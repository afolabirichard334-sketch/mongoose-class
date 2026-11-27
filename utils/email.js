const { BrevoClient } = require('@getbrevo/brevo');


const client = new BrevoClient({
    apiKey: process.env.BREVO_API_KEY
})

const sendEmail = async(content)=>{
    try {
        const response = await client.transactionalEmails.sendTransacEmail({
            sender: {
                name: 'Facebook Clone',
                email: process.env.BREVO_API_EMAIL
            },
            subject: content.subject,
            htmlContent: content.htmlContent,
            to: [{
                name: content.name,
                email: content.email
            }]
        })
        console.log('Email Sent Successfully: ', response.messageId);
        
    } catch (error) {
        console.log('Failed to Send email: ', error.message);
        
    }
}

module.exports = sendEmail