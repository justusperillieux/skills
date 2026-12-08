// A data file the film is cut from. Generate files like this from the real
// source (an API, a CSV, a database) with a fetch script, commit them, and
// render from the file: rendering never touches the network, and the numbers
// on screen are reproducible. Replace with your own.
export const DATA = {
  label: "Weekly signups",
  // Eight weeks: seven steady, then the outlier the story is about.
  values: [42, 47, 44, 51, 46, 49, 48, 310],
  // The answer to the hook's question. It must be true of the data source.
  answer: "One launch post.",
  brand: "YOUR BRAND",
  url: "example.com",
} as const;
