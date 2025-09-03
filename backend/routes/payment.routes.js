import express from 'express'
import { book_ticket } from '../controller/bookticket.controller.js'
const router = express.Router()

router.route(`/create`).post(book_ticket)

export default router