import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/registry/carat/ui/tabs"

export default function TabsExample() {
  return (
    <Tabs defaultValue="assets" className="items-center">
      <TabsList>
        <TabsTrigger value="assets">Assets</TabsTrigger>
        <TabsTrigger value="activity">Activity</TabsTrigger>
        <TabsTrigger value="nfts">NFTs</TabsTrigger>
      </TabsList>
      <TabsContent value="assets">Three tokens</TabsContent>
      <TabsContent value="activity">Nothing today</TabsContent>
      <TabsContent value="nfts">No collectibles yet</TabsContent>
    </Tabs>
  )
}
