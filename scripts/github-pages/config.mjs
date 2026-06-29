export const DEPLOY_NAME = process.env.DEPLOY_NAME;
if (!DEPLOY_NAME || !/^[A-Za-z0-9_.-]+$/.test(DEPLOY_NAME)) {
  console.error("DEPLOY_NAME must match [A-Za-z0-9_.-]");
  process.exit(1);
}
export const OUT_DIR = process.env.OUT_DIR || "deploy-out";
export const MAX_DEPLOYS = 5;
export const TARGETS = [
  {
    key: "appx",
    label: "App X(認証あり)",
    cmd: ["pnpm", "exec", "vite", "build"],
    dist: "dist/appx",
    env: { APP: "appx", VITE_BASE_PATH: `/appx-${DEPLOY_NAME}` },
  },
  {
    key: "appy",
    label: "App Y(認証なし)",
    cmd: ["pnpm", "exec", "vite", "build"],
    dist: "dist/appy",
    env: { APP: "appy", VITE_BASE_PATH: `/appy-${DEPLOY_NAME}` },
  },
  {
    key: "storybook",
    label: "Storybook",
    cmd: ["pnpm", "exec", "storybook", "build", "-o", "storybook-static"],
    dist: "storybook-static",
    env: { STORYBOOK_BASE_PATH: `/storybook-${DEPLOY_NAME}/` },
  },
];
