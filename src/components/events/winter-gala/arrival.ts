export const ARRIVED_KEY = "ajreg.winter-gala.arrived";

// Sent when the window starts to open, so the video behind it wakes up in time.
export const ENTER_EVENT = "winter-gala:enter";

// The arrival plays once per visit, and never gets in the way of a direct link
// to the video, the gallery or one photo.
export function isAlreadyInside() {
  if (window.location.hash || new URLSearchParams(window.location.search).has("foto")) return true;
  try {
    return sessionStorage.getItem(ARRIVED_KEY) === "1";
  } catch {
    return false;
  }
}

// Same rule as above, inlined before first paint so returning visitors never
// see the cover flash. It marks its own wrapper element.
export const arrivalScript = `(function(s){try{if(location.hash||/[?&]foto=/.test(location.search)||sessionStorage.getItem(${JSON.stringify(ARRIVED_KEY)})==="1")s.parentElement.dataset.inside="1"}catch(e){}})(document.currentScript)`;
