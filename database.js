// NeDB relies on deprecated util helpers that were removed in Node 20+
// polyfill them before requiring the module so inserts won't crash
const util = require("util");
if (typeof util.isArray !== "function") {
  util.isArray = Array.isArray;
}
if (typeof util.isDate !== "function") {
  util.isDate = (d) => d instanceof Date;
}
if (typeof util.isRegExp !== "function") {
  util.isRegExp = (re) => re instanceof RegExp;
}

const Datastore = require("nedb");
const path = require("path");

const tasks = new Datastore({
  filename: path.join(__dirname, "data", "tasks.db"),
  autoload: true,
  timestampData: true, // auto-adds createdAt & updatedAt
});

module.exports = { tasks };