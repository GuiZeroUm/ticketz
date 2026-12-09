import path from "path";
import resolveCampaignMediaFile from "../resolveCampaignMediaFile";

const UUID = "0f8fad5b-d9cb-469f-a165-70867728950e";
const publicDir = path.resolve("public");

describe("resolveCampaignMediaFile", () => {
  it.each([
    `1700000000000-${UUID}.png`,
    `1700000000000-${UUID}.pdf`,
    `1700000000000-${UUID}.jpeg`,
    `1700000000000-${UUID.toUpperCase()}.MP4`,
    `1700000000000-${UUID}`
  ])("aceita nome no formato do upload (%s)", name => {
    const resolved = resolveCampaignMediaFile(name);
    expect(resolved).toBe(path.resolve(publicDir, name));
    expect(resolved.startsWith(publicDir + path.sep)).toBe(true);
  });

  it.each([
    `../1700000000000-${UUID}.png`,
    "../../outro/arquivo.txt",
    "/tmp/arquivo-fora.txt",
    `/tmp/1700000000000-${UUID}.png`,
    `sub/1700000000000-${UUID}.png`,
    `sub\\1700000000000-${UUID}.png`,
    `1700000000000-${UUID}.png\0`,
    `1700000000000-${UUID}..png`,
    `1700000000000-${UUID}.tar.gz`,
    "..",
    ".",
    "",
    "arquivo.png",
    `1700000000000-0f8fad5b-d9cb-469f-a165-7086772895.png`,
    `170000000000-${UUID}.png`,
    `17000000000000-${UUID}.png`
  ])("recusa nome fora do formato (%j)", name => {
    expect(resolveCampaignMediaFile(name)).toBeNull();
  });

  it.each([null, undefined, 123, {}])("recusa valor não texto (%p)", v => {
    expect(resolveCampaignMediaFile(v)).toBeNull();
  });
});
