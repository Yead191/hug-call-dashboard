let publicGameAccessToken: string | null = null;

export function setPublicGameAccessToken(token: string | null) {
  publicGameAccessToken = token;
}

export function getPublicGameAccessToken() {
  return publicGameAccessToken;
}
