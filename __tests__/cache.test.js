const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const test = require('node:test')
const vm = require('node:vm')
const yaml = require('js-yaml')

const action = yaml.load(
  fs.readFileSync(path.join(__dirname, '../action.yml'), 'utf8')
)

// Stop when the composite step loads the platform installer.
function install(cache) {
  const step = action.runs.steps.find(step => step.run)
  assert.equal(step.if, undefined)
  const env = {
    RUNNER_TEMP: path.resolve('runner temp'),
    GITHUB_ACTION_PATH: path.resolve('action path'),
    npm_config_cache: 'existing-cache',
    USE_NPM_CACHE: cache
  }
  assert.equal(
    step.env['INPUT_NATIVESCRIPT-VERSION'],
    '${{ inputs.nativescript-version }}'
  )
  assert.equal(step.env.USE_NPM_CACHE, "${{ inputs.cache == 'true' }}")
  let npmCache
  vm.runInNewContext(step.run, {
    process: {env},
    require(id) {
      if (id === 'path') return path
      assert.equal(id, path.join(env.GITHUB_ACTION_PATH, 'dist/index.js'))
      npmCache = env.npm_config_cache
    }
  })
  return npmCache
}

test('default setup keeps the configured npm cache', () => {
  assert.equal(action.inputs.cache.default, 'false')
  assert.equal(install(action.inputs.cache.default), 'existing-cache')
})

test('opt-in setup uses the same download directory as actions/cache', () => {
  const [cache] = action.runs.steps
  assert.match(cache.uses, /^actions\/cache@/)
  assert.equal(cache.if, "inputs.cache == 'true'")
  assert.equal(cache['continue-on-error'], true)
  const cachedPath = cache.with.path.replace(
    '${{ runner.temp }}',
    path.resolve('runner temp')
  )
  assert.equal(
    path.normalize(cachedPath),
    path.join(install('true'), '_cacache')
  )
  for (const input of [
    'runner.os',
    'runner.arch',
    'inputs.nativescript-version'
  ]) {
    assert.ok(cache.with.key.includes(input))
  }
})
