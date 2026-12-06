const command = process.argv[2];
if (command !== "start" && command !== "build") {
  throw new Error("Expected start or build");
}

// Keep existing release configuration usable without letting CRA inline the legacy secret.
if (!process.env.SANITY_WRITE_TOKEN && process.env.REACT_APP_SANITY_TOKEN) {
  process.env.SANITY_WRITE_TOKEN = process.env.REACT_APP_SANITY_TOKEN;
}
process.env.REACT_APP_SANITY_TOKEN = "";

require(`react-scripts/scripts/${command}`);
