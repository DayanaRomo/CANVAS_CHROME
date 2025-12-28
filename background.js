//=============== background.js =================
chrome.runtime.onInstalled.addListener(function (details) {
  try {
    var thisVersion = chrome.runtime.getManifest().version;
    showUpdate = false;
    if (details.reason == "install") {
      console.info("First version installed");
      showUpdate = true;
      //Send message to popup.html and notify/alert user("Welcome")
    } else if (details.reason == "update") {
      console.info("Updated version: " + thisVersion);
      //Send message to popup.html and notify/alert user
      if (details.previousVersion < '0.0.50') {
        showUpdate = true;
      }

      // chrome.tabs.query({currentWindow: true, active: true}, function (tabs) {
      //   for( var i = 0; i < tabs.length; i++ ) {
      //       chrome.tabs.sendMessage(tabs[i].id, {name: "showPopupOnUpdated", version: thisVersion});
      //   }
      //   });
    }
    if (showUpdate) {
      chrome.tabs.create({ url: "update005.html"});
    }
  } catch(e) {
    console.info("OnInstall Error - " + e);
  }
});
