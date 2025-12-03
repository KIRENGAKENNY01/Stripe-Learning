require('dotenv').config(); 

const express = require('express'); 
const app = express(); 
const cors = require('cors')

app.use(express.json());
app.use(cors({
    'origin':'http://127.0.0.1:5500'
}))
// Used when the Frontend and Backend are on the same url 
// app.use(express.static('public'));

const Stripe=require('stripe');
const stripe=new Stripe(process.env.STRIPE_PRIVATE_KEY);

const storeItems= new Map([
    [1,{priceInCents:10000,name:"Learn React Today"}],
    [2,{priceInCents:20000,name:"Learn CSS Today"}],
])


app.post("/create-checkout-session", async(req,res)=> {
    try{
        const session= await stripe.checkout.sessions.create({
            payment_method_types:['card'],
            mode:'payment',
            // payment is for one time payment there is also subscriptions
            line_items:req.body.items.map(item=>{
                const storeItem= storeItems.get(item.id)
                return{
                   price_data:{
                    currency:'rwf',
                    product_data:{
                        name:storeItem.name,
                    },
                    unit_amount:storeItem.priceInCents,
                   } ,
                   quantity:item.quantity

                }
            }), 
            //Used when the Frontend and Backend are on the same url
            // success_url:`${process.env.SERVER_URL}/success.html`,
            // cancel_url:`${process.env.SERVER_URL}/failed.html`
            success_url:`${process.env.CLIENT_URL}/success.html`,
            cancel_url:`${process.env.CLIENT_URL}/failed.html`
        })
        res.json({ url: session.url})
    }catch(e){
        res.status(500).json({ error: e.message})
    }
})

app.listen(3000,()=>{
    console.log("Server is running on port 3000");
});