// Utility function to add PaysoNow chain to Web3 wallet
export async function addPaysoChain(): Promise<void> {
  // Check if window.ethereum exists (MetaMask or other Web3 wallet)
  if (typeof window === 'undefined' || !(window as any).ethereum) {
    throw new Error('No Web3 wallet found. Please install MetaMask or another Web3 wallet.')
  }

  const ethereum = (window as any).ethereum

  try {
    // Try to add the chain
    await ethereum.request({
      method: 'wallet_addEthereumChain',
      params: [
        {
          chainId: '0xebd', // 3773 in hexadecimal
          chainName: 'PaysoNow',
          nativeCurrency: {
            name: 'FPUSD',
            symbol: 'FPUSD',
            decimals: 18,
          },
          rpcUrls: ['https://rpc.paysonow.com'],
          blockExplorerUrls: ['https://exp.paysonow.com'],
        },
      ],
    })
  } catch (error: any) {
    // If the chain already exists, we can ignore the error
    if (error.code === 4902) {
      // Chain not added, try to switch to it
      await switchToPaysoChain()
    } else if (error.message?.includes('already in the list')) {
      // Chain already exists, just switch to it
      await switchToPaysoChain()
    } else {
      throw error
    }
  }
}

// Utility function to switch to PaysoNow chain
export async function switchToPaysoChain(): Promise<void> {
  if (typeof window === 'undefined' || !(window as any).ethereum) {
    throw new Error('No Web3 wallet found. Please install MetaMask or another Web3 wallet.')
  }

  const ethereum = (window as any).ethereum

  try {
    await ethereum.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: '0xebd' }],
    })
  } catch (error: any) {
    // If the chain doesn't exist, add it first
    if (error.code === 4902) {
      await addPaysoChain()
    } else {
      throw error
    }
  }
}

// Check if user has a Web3 wallet installed
export function isWeb3WalletInstalled(): boolean {
  return typeof window !== 'undefined' && !!(window as any).ethereum
}

// Utility function to add PUSD token to MetaMask
export async function addPUSDToken(): Promise<void> {
  if (typeof window === 'undefined' || !(window as any).ethereum) {
    throw new Error('No Web3 wallet found. Please install MetaMask or another Web3 wallet.')
  }

  const ethereum = (window as any).ethereum

  try {
    await ethereum.request({
      method: 'wallet_watchAsset',
      params: {
        type: 'ERC20',
        options: {
          address: '0x20c0000000000000000000000000000000000000',
          symbol: 'PUSD',
          decimals: 6,
          name: 'PUSD',
        },
      },
    })
  } catch (error: any) {
    throw new Error(error.message || 'Failed to add token')
  }
}
