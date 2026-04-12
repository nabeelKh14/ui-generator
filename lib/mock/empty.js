// Mock for node core modules in client builds
const noop = () => {};
const asyncNoop = async () => {};

module.exports = {
  createWriteStream: noop,
  createReadStream: noop,
  readFileSync: noop,
  writeFileSync: noop,
  mkdirSync: noop,
  mkdir: asyncNoop,
  readFile: asyncNoop,
  writeFile: asyncNoop,
  promises: {
    readFile: asyncNoop,
    writeFile: asyncNoop,
    stat: asyncNoop,
    mkdir: asyncNoop,
  },
  stat: asyncNoop,
  statSync: noop,
  existsSync: () => false,
  // Default export support for ES module interop
  default: {
    mkdirSync: noop,
  }
};