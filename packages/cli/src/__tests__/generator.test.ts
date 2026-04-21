import path from 'path';
import fs from 'fs-extra';
import os from 'os';
import { generateProject, ProjectOptions, Feature } from '../generator';

describe('generateProject', () => {
  let tmpDir: string;

  beforeEach(async () => {
    tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'conflux-cli-test-'));
  });

  afterEach(async () => {
    await fs.remove(tmpDir);
  });

  function makeOptions(overrides: Partial<ProjectOptions> = {}): ProjectOptions {
    return {
      projectName: path.join(tmpDir, 'test-project'),
      template: 'hardhat',
      features: [],
      skipInstall: true,
      ...overrides,
    };
  }

  /* ---------------------------------------------------------------- */
  /*  Hardhat template                                                */
  /* ---------------------------------------------------------------- */
  describe('hardhat template', () => {
    it('should generate a valid package.json', async () => {
      const opts = makeOptions();
      await generateProject(opts);

      const pkgPath = path.join(opts.projectName, 'package.json');
      expect(await fs.pathExists(pkgPath)).toBe(true);

      const pkg = JSON.parse(await fs.readFile(pkgPath, 'utf-8'));
      expect(pkg.name).toBeDefined();
      expect(pkg.scripts.compile).toBeDefined();
      expect(pkg.devDependencies.hardhat).toBeDefined();
    });

    it('should generate hardhat.config.ts', async () => {
      const opts = makeOptions();
      await generateProject(opts);

      const configPath = path.join(opts.projectName, 'hardhat.config.ts');
      expect(await fs.pathExists(configPath)).toBe(true);

      const content = await fs.readFile(configPath, 'utf-8');
      expect(content).toContain('confluxEspace');
      expect(content).toContain('1030');
    });

    it('should generate contract and test files', async () => {
      const opts = makeOptions();
      await generateProject(opts);

      expect(await fs.pathExists(path.join(opts.projectName, 'contracts/SponsorManager.sol'))).toBe(true);
      expect(await fs.pathExists(path.join(opts.projectName, 'scripts/deploy.ts'))).toBe(true);
      expect(await fs.pathExists(path.join(opts.projectName, 'test/SponsorManager.test.ts'))).toBe(true);
    });

    it('should add OpenZeppelin when gas-sponsorship feature is selected', async () => {
      const opts = makeOptions({ features: ['gas-sponsorship'] });
      await generateProject(opts);

      const pkg = JSON.parse(
        await fs.readFile(path.join(opts.projectName, 'package.json'), 'utf-8'),
      );
      expect(pkg.dependencies['@openzeppelin/contracts']).toBeDefined();
    });
  });

  /* ---------------------------------------------------------------- */
  /*  Foundry template                                                */
  /* ---------------------------------------------------------------- */
  describe('foundry template', () => {
    it('should generate a valid foundry.toml', async () => {
      const opts = makeOptions({ template: 'foundry' });
      await generateProject(opts);

      const tomlPath = path.join(opts.projectName, 'foundry.toml');
      expect(await fs.pathExists(tomlPath)).toBe(true);

      const content = await fs.readFile(tomlPath, 'utf-8');
      expect(content).toContain('conflux_espace');
      expect(content).toContain('evm.confluxrpc.com');
    });

    it('should generate src, script, and test directories', async () => {
      const opts = makeOptions({ template: 'foundry' });
      await generateProject(opts);

      expect(await fs.pathExists(path.join(opts.projectName, 'src/SponsorManager.sol'))).toBe(true);
      expect(await fs.pathExists(path.join(opts.projectName, 'script/Deploy.s.sol'))).toBe(true);
      expect(await fs.pathExists(path.join(opts.projectName, 'test/SponsorManager.t.sol'))).toBe(true);
    });
  });

  /* ---------------------------------------------------------------- */
  /*  Fullstack template                                              */
  /* ---------------------------------------------------------------- */
  describe('fullstack template', () => {
    it('should generate Next.js app structure', async () => {
      const opts = makeOptions({ template: 'fullstack' });
      await generateProject(opts);

      expect(await fs.pathExists(path.join(opts.projectName, 'next.config.js'))).toBe(true);
      expect(await fs.pathExists(path.join(opts.projectName, 'wagmi.config.ts'))).toBe(true);
      expect(await fs.pathExists(path.join(opts.projectName, 'app/layout.tsx'))).toBe(true);
      expect(await fs.pathExists(path.join(opts.projectName, 'app/page.tsx'))).toBe(true);
      expect(await fs.pathExists(path.join(opts.projectName, 'app/providers.tsx'))).toBe(true);
    });

    it('should include wagmi and viem in dependencies', async () => {
      const opts = makeOptions({ template: 'fullstack' });
      await generateProject(opts);

      const pkg = JSON.parse(
        await fs.readFile(path.join(opts.projectName, 'package.json'), 'utf-8'),
      );
      expect(pkg.dependencies.wagmi).toBeDefined();
      expect(pkg.dependencies.viem).toBeDefined();
      expect(pkg.dependencies['@tanstack/react-query']).toBeDefined();
    });
  });

  /* ---------------------------------------------------------------- */
  /*  AI agent template                                               */
  /* ---------------------------------------------------------------- */
  describe('ai-agent template', () => {
    it('should generate agent structure', async () => {
      const opts = makeOptions({ template: 'ai-agent' });
      await generateProject(opts);

      expect(await fs.pathExists(path.join(opts.projectName, 'src/index.ts'))).toBe(true);
      expect(await fs.pathExists(path.join(opts.projectName, 'src/agent.ts'))).toBe(true);
      expect(await fs.pathExists(path.join(opts.projectName, 'src/actions/conflux.ts'))).toBe(true);
    });

    it('should generate DeFi stubs when dforce/shui features selected', async () => {
      const opts = makeOptions({
        template: 'ai-agent',
        features: ['dforce', 'shui'],
      });
      await generateProject(opts);

      const defiPath = path.join(opts.projectName, 'src/actions/defi.ts');
      expect(await fs.pathExists(defiPath)).toBe(true);

      const content = await fs.readFile(defiPath, 'utf-8');
      expect(content).toContain('dForce');
      expect(content).toContain('SHUI');
    });
  });

  /* ---------------------------------------------------------------- */
  /*  Feature flags                                                   */
  /* ---------------------------------------------------------------- */
  describe('feature flags', () => {
    it('should generate MCP config when mcp feature is selected', async () => {
      const opts = makeOptions({ features: ['mcp'] });
      await generateProject(opts);

      const mcpPath = path.join(opts.projectName, '.cursor/mcp.json');
      expect(await fs.pathExists(mcpPath)).toBe(true);

      const content = JSON.parse(await fs.readFile(mcpPath, 'utf-8'));
      expect(content.mcpServers.confluxkit).toBeDefined();
    });

    it('should generate webhook config when webhook feature is selected', async () => {
      const opts = makeOptions({ features: ['webhook'] });
      await generateProject(opts);

      const hookPath = path.join(opts.projectName, 'conflux-hooks.json');
      expect(await fs.pathExists(hookPath)).toBe(true);

      const content = JSON.parse(await fs.readFile(hookPath, 'utf-8'));
      expect(content.hooks).toBeInstanceOf(Array);
    });

    it('should generate both MCP and webhook when both selected', async () => {
      const opts = makeOptions({ features: ['mcp', 'webhook'] });
      await generateProject(opts);

      expect(await fs.pathExists(path.join(opts.projectName, '.cursor/mcp.json'))).toBe(true);
      expect(await fs.pathExists(path.join(opts.projectName, 'conflux-hooks.json'))).toBe(true);
    });
  });

  /* ---------------------------------------------------------------- */
  /*  Shared files                                                    */
  /* ---------------------------------------------------------------- */
  describe('shared files', () => {
    it('should always generate .env.example, .gitignore, and README', async () => {
      const opts = makeOptions();
      await generateProject(opts);

      expect(await fs.pathExists(path.join(opts.projectName, '.env.example'))).toBe(true);
      expect(await fs.pathExists(path.join(opts.projectName, '.gitignore'))).toBe(true);
      expect(await fs.pathExists(path.join(opts.projectName, 'README.md'))).toBe(true);
    });

    it('should include Conflux addresses in .env.example', async () => {
      const opts = makeOptions();
      await generateProject(opts);

      const env = await fs.readFile(path.join(opts.projectName, '.env.example'), 'utf-8');
      expect(env).toContain('CONFLUX_ESPACE_RPC_URL');
      expect(env).toContain('evm.confluxrpc.com');
      expect(env).toContain('CONFLUX_SPONSOR_ADDRESS');
    });
  });

  /* ---------------------------------------------------------------- */
  /*  Error handling                                                  */
  /* ---------------------------------------------------------------- */
  describe('error handling', () => {
    it('should throw if project directory already exists', async () => {
      const opts = makeOptions();
      await fs.ensureDir(opts.projectName);

      await expect(generateProject(opts)).rejects.toThrow('already exists');
    });
  });
});
