export async function resolveAddressSearch(address, geocode) {
  const query = address.trim();
  try {
    const result = await geocode(query);
    if (result?.address?.trim() && result?.city?.trim() && result?.state?.trim()) {
      const region = [result.state.trim(), result.zip?.trim()].filter(Boolean).join(" ");
      return { address: `${result.address.trim()}, ${result.city.trim()}, ${region}`, confirmed: true };
    }
    const normalized = result?.normalizedAddress?.trim();
    return normalized
      ? { address: normalized, confirmed: true }
      : { address: query, confirmed: false };
  } catch {
    return { address: query, confirmed: false };
  }
}

export async function normalizeAddressForSearch(address, geocode) {
  return (await resolveAddressSearch(address, geocode)).address;
}
