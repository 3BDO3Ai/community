import { Button } from '@/components/ui/button'
import { Typography } from '@/components/ui/typography'
import React from 'react'
import { IoMdAdd } from 'react-icons/io'

export default function page() {
  return (
    <div>
       <h1 className="text-3xl font-bold underline">Hello world!</h1>
      <Button variant={"default"}>Click Me</Button>
      <Button variant={"default"} size={"icon"}>
        <IoMdAdd />
      </Button>

      <Button variant={"secondary"}>Click Me</Button>

      <Button variant={"outline"}>
        Click Me <IoMdAdd />
      </Button>
      <Button variant={"ghost"}>Click Me</Button>
      <Button variant={"link"}>Click Me</Button>
      <Button fullWidth className="md:w-56" disabled>
        Continue
      </Button>
      <Typography variant="h1">This is a Heading 1</Typography>
      <Typography variant="p">
        This is a paragraph demonstrating the typography component.
      </Typography>
    </div>
  )
}
