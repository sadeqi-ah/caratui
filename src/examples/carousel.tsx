import {
  Carousel,
  CarouselContent,
  CarouselControls,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/registry/carat/ui/carousel"

export default function CarouselExample() {
  return (
    <Carousel aria-label="Offers" className="w-full max-w-sm">
      <CarouselContent>
        {["Earn on your Gram", "Swap from 0.3%", "Only you hold the keys"].map(
          (offer) => (
            <CarouselItem key={offer} className="basis-5/6">
              <div className="flex h-36 items-end rounded-3xl bg-primary-tint p-4 font-semibold">
                {offer}
              </div>
            </CarouselItem>
          )
        )}
      </CarouselContent>
      <CarouselControls>
        <CarouselDots />
        <CarouselPrevious />
        <CarouselNext />
      </CarouselControls>
    </Carousel>
  )
}
