// AI DISCLOSURE: all code in this extension was written by Claude, an AI assistant made by Anthropic (model: Claude Sonnet 5.5), at the request of the Ultrasound capstone team, who review and test it.
// Opens the Ultrasound settings page when the banner's Settings button is pressed.
chrome.runtime.onMessage.addListener(function (msg) {
  if (msg && msg.type === "ultrasound-open-settings") chrome.runtime.openOptionsPage();
});
