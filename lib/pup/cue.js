// Ask the travelling pup (PupJourney) to react to something on the page.
export function cuePup(detail) {
  dispatchEvent(new CustomEvent("pup:cue", { detail }));
}
