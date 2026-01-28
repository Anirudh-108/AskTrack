declare module "typewriter-effect" {
  import { Component } from "react"

  export interface TypewriterOptions {
    strings?: string[]
    autoStart?: boolean
    loop?: boolean
    delay?: number
    deleteSpeed?: number
    cursor?: string
  }

  export interface TypewriterProps {
    options?: TypewriterOptions
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onInit?: (typewriter: any) => void
  }

  export default class Typewriter extends Component<TypewriterProps> {}
}
