import addresses from "../registry/addresses.json";

type Network = "mainnet" | "testnet";

interface GetContractAddressParams {
  name: string;
  network?: Network;
}

interface GetContractAddressResult {
  found: boolean;
  name: string;
  network: Network;
  address?: string;
  availableContracts?: string[];
}

export function getContractAddress(
  params: GetContractAddressParams
): GetContractAddressResult {
  const network: Network = params.network ?? "mainnet";
  const registry = addresses[network] as Record<string, string> | undefined;

  if (!registry) {
    return {
      found: false,
      name: params.name,
      network,
      availableContracts: [],
    };
  }

  // Try exact match first
  if (registry[params.name]) {
    return {
      found: true,
      name: params.name,
      network,
      address: registry[params.name],
    };
  }

  // Try case-insensitive match
  const lower = params.name.toLowerCase();
  for (const [key, value] of Object.entries(registry)) {
    if (key.toLowerCase() === lower) {
      return { found: true, name: key, network, address: value };
    }
  }

  return {
    found: false,
    name: params.name,
    network,
    availableContracts: Object.keys(registry),
  };
}
