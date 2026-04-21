import { getAbiByName, listAbiNames } from "../registry/abis.js";

interface GetContractAbiParams {
  name: string;
}

interface GetContractAbiResult {
  found: boolean;
  name: string;
  abi?: readonly Record<string, unknown>[];
  availableAbis?: string[];
}

export function getContractAbi(
  params: GetContractAbiParams
): GetContractAbiResult {
  const abi = getAbiByName(params.name);
  if (abi) {
    return { found: true, name: params.name, abi };
  }

  // Try case-insensitive match
  const lower = params.name.toLowerCase();
  for (const name of listAbiNames()) {
    if (name.toLowerCase() === lower) {
      return { found: true, name, abi: getAbiByName(name) };
    }
  }

  return {
    found: false,
    name: params.name,
    availableAbis: listAbiNames(),
  };
}
