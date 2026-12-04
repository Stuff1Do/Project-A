import Navbar from "@/components/Navbar"
import { Button } from "@/components/ui/button"

export default function Home() {
  return (
    <main className="w-full max-w-6xl mx-auto px-4 py-10 space-y-10">
      <Navbar />
      <Button>Hello World</Button>
    </main>
  )
}