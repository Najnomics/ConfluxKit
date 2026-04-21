import { Contract, JsonRpcProvider, Wallet, formatEther, parseEther } from 'ethers';
import { SponsorWhitelistControlABI } from '../abis/sponsor-whitelist-control';
import { SPONSOR_WHITELIST_CONTROL } from '../constants';

export interface SponsorInfo {
  gasSponsor: string;
  gasSponsorBalance: string;
  gasUpperBound: string;
  collateralSponsor: string;
  collateralSponsorBalance: string;
  isAllWhitelisted: boolean;
}

export interface SponsorManagerClientOptions {
  rpcUrl: string;
  privateKey?: string;
}

/**
 * Client for managing Conflux eSpace Gas & Collateral Sponsorship.
 *
 * Read operations work without a private key.
 * Write operations (setSponsor, addToWhitelist, etc.) require a private key.
 */
export class SponsorManagerClient {
  private readonly provider: JsonRpcProvider;
  private readonly contract: Contract;
  private readonly signer?: Wallet;

  constructor(options: SponsorManagerClientOptions) {
    this.provider = new JsonRpcProvider(options.rpcUrl);

    if (options.privateKey) {
      this.signer = new Wallet(options.privateKey, this.provider);
      this.contract = new Contract(
        SPONSOR_WHITELIST_CONTROL,
        SponsorWhitelistControlABI,
        this.signer,
      );
    } else {
      this.contract = new Contract(
        SPONSOR_WHITELIST_CONTROL,
        SponsorWhitelistControlABI,
        this.provider,
      );
    }
  }

  // ---------------------------------------------------------------------------
  // Read Operations
  // ---------------------------------------------------------------------------

  /**
   * Returns the current sponsor information for a contract.
   */
  async getSponsorInfo(contractAddress: string): Promise<SponsorInfo> {
    const [
      gasSponsor,
      gasSponsorBalance,
      gasUpperBound,
      collateralSponsor,
      collateralSponsorBalance,
      isAllWhitelisted,
    ] = await Promise.all([
      this.contract.getSponsorForGas(contractAddress) as Promise<string>,
      this.contract.getSponsoredBalanceForGas(contractAddress) as Promise<bigint>,
      this.contract.getSponsoredGasFeeUpperBound(contractAddress) as Promise<bigint>,
      this.contract.getSponsorForCollateral(contractAddress) as Promise<string>,
      this.contract.getSponsoredBalanceForCollateral(contractAddress) as Promise<bigint>,
      this.contract.isAllWhitelisted(contractAddress) as Promise<boolean>,
    ]);

    return {
      gasSponsor,
      gasSponsorBalance: formatEther(gasSponsorBalance),
      gasUpperBound: formatEther(gasUpperBound),
      collateralSponsor,
      collateralSponsorBalance: formatEther(collateralSponsorBalance),
      isAllWhitelisted,
    };
  }

  /**
   * Check if a specific account is whitelisted for sponsorship on a contract.
   */
  async isWhitelisted(contractAddress: string, account: string): Promise<boolean> {
    return this.contract.isWhitelisted(contractAddress, account) as Promise<boolean>;
  }

  /**
   * Estimate how many days of sponsored gas remain for a contract.
   *
   * @param contractAddress - The sponsored contract
   * @param avgGasPerTx     - Average gas cost per transaction in CFX (e.g. 0.001)
   * @param txPerDay        - Estimated transactions per day
   * @returns Estimated days of runway remaining
   */
  async getRunway(
    contractAddress: string,
    avgGasPerTx: number,
    txPerDay: number,
  ): Promise<number> {
    const balance = await this.contract.getSponsoredBalanceForGas(contractAddress) as Promise<bigint>;
    const balanceNum = Number(formatEther(await balance));
    const dailyCost = avgGasPerTx * txPerDay;
    if (dailyCost <= 0) return Infinity;
    return balanceNum / dailyCost;
  }

  // ---------------------------------------------------------------------------
  // Write Operations (require private key)
  // ---------------------------------------------------------------------------

  private requireSigner(): Wallet {
    if (!this.signer) {
      throw new Error('SponsorManagerClient: write operations require a privateKey');
    }
    return this.signer;
  }

  /**
   * Set the gas sponsor for a contract. Sends CFX as the sponsorship fund.
   *
   * @param contractAddress - Target contract to sponsor
   * @param upperBound      - Max gas fee (in CFX) per sponsored transaction
   * @param valueCFX        - Amount of CFX to deposit as sponsorship (default: "1")
   */
  async setSponsorForGas(
    contractAddress: string,
    upperBound: string,
    valueCFX: string = '1',
  ): Promise<string> {
    this.requireSigner();
    const tx = await this.contract.setSponsorForGas(
      contractAddress,
      parseEther(upperBound),
      { value: parseEther(valueCFX) },
    );
    const receipt = await tx.wait();
    return receipt.hash as string;
  }

  /**
   * Set the collateral sponsor for a contract. Sends CFX as collateral fund.
   *
   * @param contractAddress - Target contract to sponsor
   * @param valueCFX        - Amount of CFX to deposit (default: "1")
   */
  async setSponsorForCollateral(
    contractAddress: string,
    valueCFX: string = '1',
  ): Promise<string> {
    this.requireSigner();
    const tx = await this.contract.setSponsorForCollateral(contractAddress, {
      value: parseEther(valueCFX),
    });
    const receipt = await tx.wait();
    return receipt.hash as string;
  }

  /**
   * Add accounts to the sponsorship whitelist for a contract.
   * Must be called by the contract admin.
   *
   * @param contractAddress - The contract whose whitelist to modify
   * @param accounts        - Array of addresses to whitelist
   */
  async addToWhitelist(contractAddress: string, accounts: string[]): Promise<string> {
    this.requireSigner();
    // addPrivilege is called on the target contract, which delegates to the
    // SponsorWhitelistControl built-in. We call the built-in directly here;
    // the caller must be the contract admin.
    const targetContract = new Contract(
      contractAddress,
      [
        {
          name: 'addPrivilege',
          type: 'function',
          stateMutability: 'nonpayable',
          inputs: [{ name: 'addresses', type: 'address[]' }],
          outputs: [],
        },
      ],
      this.signer,
    );
    const tx = await targetContract.addPrivilege(accounts);
    const receipt = await tx.wait();
    return receipt.hash as string;
  }

  /**
   * Remove accounts from the sponsorship whitelist for a contract.
   * Must be called by the contract admin.
   */
  async removeFromWhitelist(contractAddress: string, accounts: string[]): Promise<string> {
    this.requireSigner();
    const targetContract = new Contract(
      contractAddress,
      [
        {
          name: 'removePrivilege',
          type: 'function',
          stateMutability: 'nonpayable',
          inputs: [{ name: 'addresses', type: 'address[]' }],
          outputs: [],
        },
      ],
      this.signer,
    );
    const tx = await targetContract.removePrivilege(accounts);
    const receipt = await tx.wait();
    return receipt.hash as string;
  }

  /**
   * Fund gas sponsorship for a contract. Alias for setSponsorForGas.
   *
   * @param contractAddress - Target contract to sponsor
   * @param amountCFX       - Amount of CFX to deposit
   * @param upperBound      - Max gas fee per tx (default: "0.01")
   */
  async fund(
    contractAddress: string,
    amountCFX: string,
    upperBound: string = '0.01',
  ): Promise<string> {
    return this.setSponsorForGas(contractAddress, upperBound, amountCFX);
  }

  // ---------------------------------------------------------------------------
  // Static Helpers
  // ---------------------------------------------------------------------------

  /**
   * Returns a complete TypeScript code snippet showing how to set up gas
   * sponsorship for a contract using this SDK.
   */
  static getSetupScript(contractAddress: string): string {
    return `
import { SponsorManagerClient } from '@confluxkit/sdk';

const client = new SponsorManagerClient({
  rpcUrl: 'https://evm.confluxrpc.com',
  privateKey: process.env.PRIVATE_KEY!,
});

async function setup() {
  // 1. Sponsor gas — deposit 10 CFX, allow up to 0.01 CFX per tx
  const gasTx = await client.setSponsorForGas(
    '${contractAddress}',
    '0.01',  // upper bound per tx
    '10',    // total deposit
  );
  console.log('Gas sponsor tx:', gasTx);

  // 2. Sponsor collateral — deposit 50 CFX
  const colTx = await client.setSponsorForCollateral('${contractAddress}', '50');
  console.log('Collateral sponsor tx:', colTx);

  // 3. Whitelist all users (pass zero address to whitelist everyone)
  const wlTx = await client.addToWhitelist(
    '${contractAddress}',
    ['0x0000000000000000000000000000000000000000'],
  );
  console.log('Whitelist tx:', wlTx);

  // 4. Check runway
  const days = await client.getRunway('${contractAddress}', 0.001, 100);
  console.log('Estimated runway:', days, 'days');
}

setup().catch(console.error);
`.trim();
  }
}
