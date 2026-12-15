export type FaqPageSection = {
  id: string
  title: string
  items: { question: string; answer: string }[]
}

/** Content sourced from https://thecupcakedesire.com.au/faq/ */
export const FAQ_PAGE_SECTIONS: FaqPageSection[] = [
  {
    id: 'general',
    title: 'FAQ',
    items: [
      {
        question: 'How do I care for my cupcakes?',
        answer:
          'Our cupcakes can be kept at room temperature or in the fridge should you prefer.',
      },
      {
        question: 'How long do cupcakes last?',
        answer:
          'Cupcakes usually last 1–2 days at room temperature. Those with cream cheese, whipped cream or custard fillings last 2–3 days in the refrigerator. Frozen cupcakes can maintain their best quality for 2–3 months. Always store cupcakes properly in airtight containers to maintain freshness. Read the <a href="https://thecupcakedesire.com.au/blogs/how-long-can-cupcakes-last" class="font-medium text-cocoa underline underline-offset-4 decoration-rose-accent"><strong>How Long Do Cupcakes Last Blog</strong></a>.',
      },
      {
        question: 'How will I know my order has gone through to you?',
        answer:
          'You will receive an email receipt and order confirmation from us confirming your order has been processed within a few minutes of placing your order.',
      },
      {
        question: 'Can I purchase a gift voucher?',
        answer: 'Yes.',
      },
      {
        question: 'How do I arrange corporate or bulk orders?',
        answer:
          'Please go to our <a href="/corporate" class="font-medium text-cocoa underline underline-offset-4 decoration-rose-accent">corporate page</a> and complete the form. Alternatively just send us an email <a href="mailto:info@thecupcakedesire.com.au" class="font-medium text-cocoa underline underline-offset-4 decoration-rose-accent">info@thecupcakedesire.com.au</a> and one of our team members will give you a call to discuss your enquiry and to work out the best price for you.',
      },
      {
        question: 'How much notice do you require for orders?',
        answer:
          'Order by 12 noon for next-weekday delivery, generally 9am to 3pm. Cakes need 3 days’ notice. Larger or custom orders may need longer.',
      },
      {
        question: 'Do you do any custom cakes and cupcakes?',
        answer:
          'Yes, we cater for themed occasions, give us a call on <a href="tel:+61397050051" class="font-medium text-cocoa underline underline-offset-4 decoration-rose-accent">03 9705 0051</a> or send us an email <a href="mailto:info@thecupcakedesire.com.au" class="font-medium text-cocoa underline underline-offset-4 decoration-rose-accent">info@thecupcakedesire.com.au</a> and we will be happy to discuss your requirements. Check our <a href="https://www.facebook.com/thecupcakedesire/" target="_blank" rel="noopener noreferrer" class="font-medium text-cocoa underline underline-offset-4 decoration-rose-accent">Facebook</a> and <a href="https://www.instagram.com/thecupcakedesire/" target="_blank" rel="noopener noreferrer" class="font-medium text-cocoa underline underline-offset-4 decoration-rose-accent">Instagram</a> pages to see some of our recent work.',
      },
      {
        question: 'Do your cupcakes contain nuts or dairy?',
        answer:
          'Some of our flavors do contain nuts and therefore our products have been made in an environment where nuts are present.',
      },
      {
        question: 'Can I get custom designed or printed cupcakes?',
        answer:
          'Yes! We can work with you to create the perfect cupcakes for your event or celebration! Get in touch with our cupcakes team on <a href="mailto:info@thecupcakedesire.com.au" class="font-medium text-cocoa underline underline-offset-4 decoration-rose-accent">info@thecupcakedesire.com.au</a> to talk about your order.',
      },
      {
        question: 'When do I have to place my order?',
        answer:
          'You can place your order 12 months in advance but we do require minimum 3 days’ notice for any delivery order.',
      },
    ],
  },
  {
    id: 'delivery',
    title: 'Delivery related FAQs',
    items: [
      {
        question: 'Do you offer delivery?',
        answer:
          'Yes, we do deliver cupcakes to all Metro areas in Melbourne except on Sat, Sun and Public holidays. You can place order to be delivered on Friday if your occasion is on Saturday.',
      },
      {
        question: 'When will I receive my delivery?',
        answer: 'Deliveries are generally made between 9:00am and 3:00pm.',
      },
      {
        question: 'What happens if no one is available to accept a delivery?',
        answer:
          'In the event that the goods are dispatched and the recipient is not available to accept delivery, goods will be left on doorstep. Cupcakes Desire take no responsibility for goods after first attempt of delivery has been made.',
      },
      {
        question: 'Can I pay after delivery?',
        answer:
          'No. As our products are freshly baked and perishable, full payment is required before baking and dispatch.',
      },
      {
        question: 'Can I track my cupcake or cake delivery?',
        answer:
          'While we don’t offer live tracking, you’re welcome to call us for an estimated delivery time.',
      },
      {
        question: 'Do you offer same-day or next-weekday delivery?',
        answer:
          'Order by 12 noon for next-weekday delivery, generally 9am to 3pm. Book as early as you can. Delivery is on weekdays only.',
      },
      {
        question: 'How much does delivery cost?',
        answer:
          'Metro Melbourne delivery $0 to $20 by suburb, free over $100. Outside Metro by quote.',
      },
      {
        question: 'Do you deliver on weekends?',
        answer:
          'No. We deliver on weekdays only. We do not deliver on Saturdays, Sundays, or public holidays. If your occasion is on a Saturday, you can order for Friday delivery so your box is ready for the weekend.',
      },
      // Seasonal: remove on or after Mon 11 Jan 2027.
      {
        question: 'What is the last day to order cupcakes before Christmas?',
        answer:
          "Order by 12 noon on Monday 14 December 2026 for our last delivery day, Tuesday 15 December. Our kitchen is closed from 16 December 2026 through 10 January 2027, so there is no baking or delivery on those days, including Christmas Day, Boxing Day and New Year's Day. Deliveries restart on Monday 11 January 2027.",
      },
      {
        question: 'Can I order over the Christmas break for delivery in January?',
        answer:
          'Yes, if you order by Tuesday 15 December 2026. Until then you can book any delivery weekday from Monday 11 January 2027 onwards. From 16 December 2026 through 10 January 2027 we are not accepting any orders, so the website will not take a booking during that time. Ordering reopens on Monday 11 January.',
      },
      {
        question: 'Can I order a cake for delivery in December?',
        answer:
          "Cakes are paused for delivery from 2 December through 15 December, and our kitchen is closed from 16 December 2026 through 10 January 2027. The next cake delivery day is Monday 11 January 2027. Cakes need 3 days' notice, and until 15 December you can book a cake for delivery from 11 January. Cupcakes stay available until Tuesday 15 December.",
      },
      {
        question: 'What if I don’t receive my order on time or on the scheduled date?',
        answer:
          'This is extremely rare. However, please contact us immediately if you experience any delay so we can assist promptly.',
      },
      {
        question: 'What should I do if my order arrives damaged or in poor condition?',
        answer:
          'Please email us a photo of the order as soon as possible, and we’ll respond quickly to resolve the issue.',
      },
      {
        question: 'Can I request a specific delivery time?',
        answer:
          'Yes, specific delivery times can be arranged upon request by calling us. An additional charge may apply.',
      },
      {
        question: 'What types of cakes and cupcakes are available for delivery?',
        answer: 'Our entire range of cakes and cupcakes is available and eligible for delivery.',
      },
      {
        question: 'What if I miss the delivery window?',
        answer:
          'Our drivers will usually call the recipient or the purchaser upon arrival to discuss the best option. If no contact can be made, the order will be left at the premises.',
      },
      {
        question: 'Do you offer next-weekday cake delivery for special occasions?',
        answer:
          'Cakes need 3 days’ notice. Custom cupcakes can often be arranged with shorter notice. Please contact us to discuss availability and any extra charges.',
      },
      {
        question: 'Do you make eggless cupcakes?',
        answer:
          'Yes. Every flavour has an eggless alternative. For eggless bakes, the egg is replaced by oil and water. Made in a shared kitchen that also handles nuts, gluten, dairy, eggs, soy and sesame, so not suitable for severe allergies or coeliac disease. For other dietary questions, please contact us before ordering.',
      },
      {
        question: 'How much do small wedding packages start from?',
        answer:
          'Small wedding packages start from $300. Enquire with your date and guest numbers and we will confirm a quote.',
      },
    ],
  },
]

export function getAllFaqPageItems() {
  return FAQ_PAGE_SECTIONS.flatMap((section) => section.items)
}

export function stripHtml(html: string) {
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&rsquo;/g, '\u2019')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}
