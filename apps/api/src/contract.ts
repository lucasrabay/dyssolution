// Shapes of what the server sends and receives. The web app imports these as
// types only ('@dyssolution/api/contract'), so both ends agree at compile time.

export interface Health {
  ok: boolean
  /** Version of the session contract the server was built against. */
  contractVersion: number
}
