const path = require('path')
const { getDefaultConfig } = require('expo/metro-config')

const config = getDefaultConfig(__dirname)
// The website and this app share the same form fields and validation.
config.watchFolders = [path.resolve(__dirname, '../src/lib')]

module.exports = config
