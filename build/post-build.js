const path = require("path");
const fs = require("fs");
const util = require("util");
const appVersion = require("../package.json").version;

const readDir = util.promisify(fs.readdir);
const writeFile = util.promisify(fs.writeFile);
const readFile = util.promisify(fs.readFile);

console.log("\nRunning post-build tasks");

// Define the dist folder path
const distFolderPath = path.join(__dirname, "../dist");

// our version.json will be in the dist folder
const versionFilePath = path.join(distFolderPath, "version.json");

let mainHash = "";
let mainBundleFile = "";
let mainFilepath = "";
let replacedFile = "";

function replaceFileVersion(myFile, files) {
  mainBundleFile = files.find((f) => myFile.test(f));
  if (mainBundleFile) {
    let matchHash = mainBundleFile.match(myFile);
    if (matchHash.length > 1 && !!matchHash[1]) {
      mainHash = matchHash[1];
    }
  }
  mainFilepath = path.join(distFolderPath, mainBundleFile);

  return readFile(mainFilepath, "utf8").then((mainFileData) => {
    replacedFile = mainFileData.replace(
      "{{POST_BUILD_ENTERS_HASH_HERE}}",
      mainHash
    );

    console.log(
      "\x1b[34m%s\x1b[0m",
      `Replacing version ${appVersion} in file ${mainFilepath}`
    );
    writeFile(mainFilepath, replacedFile);
    return true;
  });
}

// read the dist folder files and find the one we're looking for
readDir(distFolderPath)
  .then((files) => {
    console.log(`----------------------------------`);
    replaceFileVersion(/^main.?([a-z0-9]*)?(\.bundle)?.js$/, files).then(
      (a) => {
        console.log("\x1b[32m%s\x1b[0m", "Finish replacing files");
      }
    );
    console.log(
      "\x1b[36m%s\x1b[0m",
      `Writing version and hash to ${versionFilePath}`
    );
    const src = `{"version": "${appVersion}", "hash": "${new Date().getTime()}"}`;
    writeFile(versionFilePath, src);
  })
  .then(() => {
    if (!mainBundleFile) {
      console.log("\x1b[31m%s\x1b[0m", `Error file not found !!!!!!!!!!!!!!!!`);
      return;
    }
  })
  .catch((err) => {
    console.log("\x1b[31m%s\x1b[0m", `Error with post build ${err}`);
  });
