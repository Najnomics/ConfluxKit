import { Contract, JsonRpcProvider, formatEther } from 'ethers';
import { SHUIStakingABI } from '../abis/shui';
import { getContractAddress } from '../constants';

export interface StakingInfo {
  totalStaked: string;
  rewardRate: string;
  stakingToken: string;
  rewardsToken: string;
}

export interface SHUIClientOptions {
  rpcUrl: string;
  network?: 'mainnet' | 'testnet';
}

/**
 * Read-only client for SHUI Finance staking on Conflux eSpace.
 */
export class SHUIClient {
  private readonly provider: JsonRpcProvider;
  private readonly contract: Contract;

  constructor(options: SHUIClientOptions) {
    const network = options.network ?? 'mainnet';
    this.provider = new JsonRpcProvider(options.rpcUrl);
    const address = getContractAddress('shuiStaking', network);
    this.contract = new Contract(address, SHUIStakingABI, this.provider);
  }

  /**
   * Get the staked balance for an account.
   */
  async getStakedBalance(account: string): Promise<string> {
    const balance = (await this.contract.getStakedBalance(account)) as bigint;
    return formatEther(balance);
  }

  /**
   * Get the current APR (annualized, basis-point mantissa).
   * The raw value is an 18-decimal fixed-point number.
   */
  async getAPR(): Promise<string> {
    const apr = (await this.contract.getAPR()) as bigint;
    return formatEther(apr);
  }

  /**
   * Get general staking contract info.
   */
  async getStakingInfo(): Promise<StakingInfo> {
    const [totalStaked, rewardRate, stakingToken, rewardsToken] = await Promise.all([
      this.contract.totalStaked() as Promise<bigint>,
      this.contract.rewardRate() as Promise<bigint>,
      this.contract.stakingToken() as Promise<string>,
      this.contract.rewardsToken() as Promise<string>,
    ]);

    return {
      totalStaked: formatEther(totalStaked),
      rewardRate: formatEther(rewardRate),
      stakingToken,
      rewardsToken,
    };
  }
}
