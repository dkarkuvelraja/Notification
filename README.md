
npm install
cp .env.example .env

Method 1:
npm run build
npm start

Method 2:
npm run dev

To connect io client 
npm run testSocket

POST /notifications/email
This path is to send email

GET /notifications/queue-status
This path is to check the status of the mails sended