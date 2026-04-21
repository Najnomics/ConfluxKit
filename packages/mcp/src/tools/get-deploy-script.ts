import {
  getDeployScript as generateScript,
  listContractTypes,
  type ContractType,
  type Network,
} from "../registry/deploy-scripts.js";

interface GetDeployScriptParams {
  contractType: string;
  network?: string;
}

interface GetDeployScriptResult {
  found: boolean;
  contractType: string;
  network: string;
  script?: string;
  availableTypes?: string[];
}

export function getDeployScript(
  params: GetDeployScriptParams
): GetDeployScriptResult {
  const network = (params.network ?? "mainnet") as Network;
  const contractType = params.contractType as ContractType;
  const script = generateScript({ contractType, network });

  if (script) {
    return { found: true, contractType, network, script };
  }

  return {
    found: false,
    contractType,
    network,
    availableTypes: listContractTypes(),
  };
}
