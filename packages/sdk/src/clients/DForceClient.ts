import { Contract, JsonRpcProvider, formatUnits } from 'ethers';
import { DForceUnitrollerABI, DForceITokenABI } from '../abis/dforce';
import { getContractAddress } from '../constants';

export interface MarketInfo {
  iTokenAddress: string;
  collateralFactor: string;
  borrowFactor: string;
  borrowCapacity: string;
  supplyCapacity: string;
  mintPaused: boolean;
  redeemPaused: boolean;
  borrowPaused: boolean;
}

export interface MarketRates {
  supplyRatePerBlock: string;
  borrowRatePerBlock: string;
  totalSupply: string;
  totalBorrows: string;
  cash: string;
  exchangeRate: string;
}

export interface AccountLiquidity {
  liquidity: string;
  shortfall: string;
}

export interface DForceClientOptions {
  rpcUrl: string;
  network?: 'mainnet' | 'testnet';
}

/**
 * Read-only client for dForce Unitus lending protocol on Conflux eSpace.
 */
export class DForceClient {
  private readonly provider: JsonRpcProvider;
  private readonly unitroller: Contract;

  constructor(options: DForceClientOptions) {
    const network = options.network ?? 'mainnet';
    this.provider = new JsonRpcProvider(options.rpcUrl);
    const address = getContractAddress('dForceUnitroller', network);
    this.unitroller = new Contract(address, DForceUnitrollerABI, this.provider);
  }

  /**
   * Get the list of all active iToken market addresses.
   */
  async getMarkets(): Promise<string[]> {
    return this.unitroller.getAlliTokens() as Promise<string[]>;
  }

  /**
   * Get supply and borrow rates for a specific iToken market.
   */
  async getMarketRates(iTokenAddress: string): Promise<MarketRates> {
    const iToken = new Contract(iTokenAddress, DForceITokenABI, this.provider);

    const [supplyRate, borrowRate, totalSupply, totalBorrows, cash, exchangeRate] =
      await Promise.all([
        iToken.supplyRatePerBlock() as Promise<bigint>,
        iToken.borrowRatePerBlock() as Promise<bigint>,
        iToken.totalSupply() as Promise<bigint>,
        iToken.totalBorrows() as Promise<bigint>,
        iToken.getCash() as Promise<bigint>,
        iToken.exchangeRateStored() as Promise<bigint>,
      ]);

    return {
      supplyRatePerBlock: formatUnits(supplyRate, 18),
      borrowRatePerBlock: formatUnits(borrowRate, 18),
      totalSupply: formatUnits(totalSupply, 18),
      totalBorrows: formatUnits(totalBorrows, 18),
      cash: formatUnits(cash, 18),
      exchangeRate: formatUnits(exchangeRate, 18),
    };
  }

  /**
   * Get the account liquidity (borrowing power) for an address.
   */
  async getAccountLiquidity(account: string): Promise<AccountLiquidity> {
    const [liquidity, shortfall] = await this.unitroller.getAccountLiquidity(account) as [bigint, bigint];
    return {
      liquidity: formatUnits(liquidity, 18),
      shortfall: formatUnits(shortfall, 18),
    };
  }
}
