const path = require("path");
const fs = require("fs");
const util = require("util");
const appVersion = require("../package.json").version;

const readDir = util.promisify(fs.readdir);
const writeFile = util.promisify(fs.writeFile);
const readFile = util.promisify(fs.readFile);

console.log("\nRunning post-build tasks");

// Define the folder path
const distFolder = "../dist";

let mainHash = "";
let mainBundleFile = "";
let mainTag = "";
let mainBundleRegexp = /^main.?([a-z0-9]*)?(\.bundle)?.js$/;

readDir(path.join(__dirname, distFolder))
  .then((files) => {
    mainBundleFile = files.find((f) => mainBundleRegexp.test(f));
    if (mainBundleFile) {
      let matchHash = mainBundleFile.match(mainBundleRegexp);
      if (matchHash.length > 1 && !!matchHash[1]) {
        mainHash = matchHash[1];
      }
      const args = require("minimist")(process.argv.slice(2));
      mainTag = args._[0];
    }
    return true;
  })
  .then(() => {
    if (!mainBundleFile) {
      console.error(`Error file not found !!!!!!!!!!!!!!!!`);
      return;
    }
    if (util.isNullOrUndefined(mainTag)) {
      console.error(`Error Tag not found !!!!!!!!!!!!!!!!`);
      return;
    }
    const version = new Date().getTime();
    console.log(`Assigning version "${version}" to file index.html`);
    const mainIndex = path.join(__dirname, distFolder + "/index.html");

    return readFile(mainIndex, "utf8").then((mainIndexData) => {
      let replacedIndex = mainIndexData.replace(/.css/g, ".css?v=" + version);
      replacedIndex = mainIndexData.replace(/.js"/g, `.js?v=` + version + `"`);
      if (mainTag === "prd") {
        replacedIndex = replacedIndex.replace(/dfp_devs/g, "dfp_prod");
      }
      console.log(
        `Writing ${version} hash for version ${appVersion} in file index.html`
      );
      return writeFile(mainIndex, replacedIndex);
    });
  })
  .catch((err) => {
    console.log("Error with post build:", err);
  });
