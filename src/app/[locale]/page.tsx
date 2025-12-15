import { Button } from '@/components/ui/button';
import { Typography } from '@/components/ui/typography';
import {useTranslations} from 'next-intl';
 
export default function HomePage() {
  // const t = useTranslations('common');
  return      <>
   <h1 className="text-3xl font-bold underline">
      Hello world!
    </h1>
    <Button variant={"default"}>Click Me</Button>
    <Typography variant="h1">This is a Heading 1</Typography>
    <Typography variant="p">This is a paragraph demonstrating the typography component.</Typography>
  </>
;
}