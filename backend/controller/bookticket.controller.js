import Stripe from "stripe"
const secret_key = process.env.STRIPE_SECRET_KEY
const stripe = new Stripe(`sk_test_51K54oQGZOiEmnLbL5qeXEZ4OUP48eE0Id6o6OMdzyR8CPBS5gBXsxDcUSjVGzPe0yqVCABwK9M8dW79QKRqO6AKs00U60su3Pm`)

export const book_ticket = async(req,res)=>{
    const { eventId, price } = req.body
    try {
        const paymentIntent = await stripe.paymentIntents.create({
            amount: price,
            currency: 'usd',
            automatic_payment_methods: {
                enabled: true
            }
        });
        return res.status(201).json({
            clientSecret: paymentIntent.client_secret,
            message: "Successfully processed the payment",
            success: true
        });
    } catch (error) {
        console.log("the error is", error)
        return res.status(400).json({message:"Failed to create the payment",success:false})
    }

}