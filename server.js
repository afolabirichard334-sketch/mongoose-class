const express = require('express')
require('dotenv').config()
require ('./database/database')
const userRouter = require('./routes/userRouter')

const PORT = process.env.PORT || 2001
const app = express()


app.use(express.json())
app.use(userRouter)




app.listen(PORT, () =>{
    console.log(`Server is Running on PORT ${PORT}`)
})
