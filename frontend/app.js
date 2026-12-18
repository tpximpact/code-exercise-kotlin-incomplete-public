const path = require('path');
const express = require('express');
const nunjucks = require('nunjucks');
const { api } = require('./src/services/apiClient');
const { validateShortenForm } = require('./src/validation');

const app = express();

const govukDist = path.join(__dirname, 'node_modules/govuk-frontend/dist');

nunjucks.configure([path.join(__dirname, 'views'), govukDist], {
  autoescape: true,
  express: app,
});
app.set('view engine', 'njk');

app.locals.serviceName = 'Snip';
app.locals.serviceUrl = '/';

app.use(express.urlencoded({ extended: false }));

// GOV.UK Frontend compiled CSS/JS, fonts and images
app.use('/assets', express.static(path.join(govukDist, 'govuk/assets')));
app.use('/govuk', express.static(path.join(govukDist, 'govuk')));
app.use('/public', express.static(path.join(__dirname, 'public')));

// Pass the public host to the API so generated short URLs point at this frontend.
function forwardedFor(req) {
  return { host: req.get('host'), proto: req.protocol };
}

async function renderIndex(req, res, view = {}) {
  let urls = [];
  let error = view.error;
  try {
    urls = await api.listAll(forwardedFor(req));
  } catch (e) {
    error = error || e.message || 'Failed to load URLs.';
  }
  res.render('index.njk', { urls, form: {}, ...view, error });
}

// --- Routes ---

app.get('/', async (req, res) => {
  await renderIndex(req, res);
});

app.post('/shorten', async (req, res) => {
  const fullUrl = (req.body.fullUrl || '').trim();
  const customAlias = (req.body.customAlias || '').trim();

  const validationError = validateShortenForm(fullUrl, customAlias);
  if (validationError) {
    res.status(400);
    return renderIndex(req, res, { form: { fullUrl, customAlias }, validationError });
  }

  try {
    const lastCreated = await api.shorten(
      { fullUrl, customAlias: customAlias || undefined },
      forwardedFor(req),
    );
    return renderIndex(req, res, { lastCreated });
  } catch (e) {
    res.status(400);
    return renderIndex(req, res, {
      form: { fullUrl, customAlias },
      error: e.message || 'Failed to shorten URL.',
    });
  }
});

app.post('/delete/:alias', async (req, res) => {
  try {
    await api.delete(req.params.alias);
    return res.redirect('/');
  } catch (e) {
    return renderIndex(req, res, { error: e.message || 'Failed to delete URL.' });
  }
});

// Alias redirect route: single-segment paths that look like an alias
app.get(/^\/([a-zA-Z0-9-]{2,64})$/, async (req, res, next) => {
  try {
    const location = await api.resolve(req.params[0]);
    if (!location) {
      return res.status(404).render('not-found.njk');
    }
    return res.redirect(location.status, location.url);
  } catch (e) {
    return next(e);
  }
});

app.use((req, res) => {
  res.status(404).render('not-found.njk');
});

module.exports = app;
