import test from 'node:test';
import assert from 'node:assert/strict';
import { getAppRootPath, joinAppUrl } from './navigation';

test('getAppRootPath derives exact repo root from bundled /assets/ scriptUrl', () => {
  assert.equal(
    getAppRootPath(
      '/our-little-universe',
      './',
      'https://dragoon-prog.github.io/our-little-universe/assets/navigation-123.js',
    ),
    '/our-little-universe/',
  );
  assert.equal(
    getAppRootPath(
      '/our-little-universe/worlds/sunflower/',
      '/',
      'https://dragoon-prog.github.io/our-little-universe/assets/navigation-123.js',
    ),
    '/our-little-universe/',
  );
  assert.equal(
    getAppRootPath(
      '/worlds/ocean/',
      './',
      'https://example.com/assets/navigation-123.js',
    ),
    '/',
  );
});

test('getAppRootPath uses explicit absolute base URL when provided', () => {
  assert.equal(getAppRootPath('/worlds/ocean/', '/'), '/');
  assert.equal(
    getAppRootPath('/our-little-universe/worlds/ocean/', '/our-little-universe/'),
    '/our-little-universe/',
  );
  assert.equal(
    getAppRootPath('/our-little-universe/', '/our-little-universe'),
    '/our-little-universe/',
  );
});

test('getAppRootPath infers app root when built with relative base "./"', () => {
  assert.equal(getAppRootPath('/', './'), '/');
  assert.equal(getAppRootPath('/worlds/ocean/', './'), '/');
  assert.equal(getAppRootPath('/our-little-universe', './'), '/our-little-universe/');
  assert.equal(getAppRootPath('/our-little-universe/', './'), '/our-little-universe/');
  assert.equal(getAppRootPath('/our-little-universe/index.html', './'), '/our-little-universe/');
  assert.equal(
    getAppRootPath('/our-little-universe/worlds/sunflower/', './'),
    '/our-little-universe/',
  );
  assert.equal(
    getAppRootPath('/our-little-universe/worlds/smiski/index.html', './'),
    '/our-little-universe/',
  );
});

test('joinAppUrl handles root, world routes, and query strings without double slashes', () => {
  assert.equal(joinAppUrl('/', '/'), '/');
  assert.equal(joinAppUrl('/our-little-universe/', '/'), '/our-little-universe/');
  assert.equal(
    joinAppUrl('/our-little-universe/', '/worlds/ocean/'),
    '/our-little-universe/worlds/ocean/',
  );
  assert.equal(
    joinAppUrl('/our-little-universe/', '/?surprise=1'),
    '/our-little-universe/?surprise=1',
  );
});
