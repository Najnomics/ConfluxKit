import { Contract, JsonRpcProvider, formatUnits } from 'ethers';
import { ERC20ABI } from '../abis/erc20';

export interface TokenClientOptions {
  rpcUrl: string;
  tokenAddress: string;
}

/**
 * Generic ERC-20 read-only client.
 * Works with any standard ERC-20 token on Conflux eSpace (AxCNH, USDT0, etc.).
 */
export class TokenClient {
  private readonly provider: JsonRpcProvider;
  private readonly contract: Contract;
  public readonly tokenAddress: string;

  constructor(options: TokenClientOptions) {
    this.provider = new JsonRpcProvider(options.rpcUrl);
    this.tokenAddress = options.tokenAddress;
    this.contract = new Contract(options.tokenAddress, ERC20ABI, this.provider);
  }

  /**
   * Get the token balance for an account, formatted with the token's decimals.
   */
  async balanceOf(account: string): Promise<string> {
    const [balance, decimals] = await Promise.all([
      this.contract.balanceOf(account) as Promise<bigint>,
      this.contract.decimals() as Promise<bigint>,
    ]);
    return formatUnits(balance, Number(decimals));
  }

  /**
   * Get the total supply, formatted with the token's decimals.
   */
  async totalSupply(): Promise<string> {
    const [supply, decimals] = await Promise.all([
      this.contract.totalSupply() as Promise<bigint>,
      this.contract.decimals() as Promise<bigint>,
    ]);
    return formatUnits(supply, Number(decimals));
  }

  /**
   * Get the number of decimals the token uses.
   */
  async decimals(): Promise<number> {
    const d = (await this.contract.decimals()) as bigint;
    return Number(d);
  }

  /**
   * Get the token symbol (e.g. "AxCNH", "USDT0").
   */
  async symbol(): Promise<string> {
    return this.contract.symbol() as Promise<string>;
  }

  /**
   * Get the token name.
   */
  async name(): Promise<string> {
    return this.contract.name() as Promise<string>;
  }

  /**
   * Get the allowance granted by `owner` to `spender`, formatted with decimals.
   */
  async allowance(owner: string, spender: string): Promise<string> {
    const [value, decimals] = await Promise.all([
      this.contract.allowance(owner, spender) as Promise<bigint>,
      this.contract.decimals() as Promise<bigint>,
    ]);
    return formatUnits(value, Number(decimals));
  }
}
