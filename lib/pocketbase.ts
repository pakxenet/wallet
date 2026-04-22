import PocketBase from "pocketbase"

const pb = new PocketBase("https://wallet.paysonow.com")

// Load auth state from cookie on client side and persist changes
if (typeof window !== "undefined") {
  pb.authStore.loadFromCookie(document.cookie)
  pb.authStore.onChange(() => {
    document.cookie = pb.authStore.exportToCookie({ httpOnly: false, sameSite: "Lax" })
  })
}

export default pb
