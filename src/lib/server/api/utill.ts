import { server$ } from "@builder.io/qwik-city"

export const sayHello = server$((name: string) => { 
  return {
    message: "Hello " + name
   }
})