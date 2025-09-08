const auth = require('./auth.json')
const response = require('./response.json')
const users = require('./users.json')
const email = require('./email.json')

module.exports = {
  ...auth,
  ...response,
  ...users,
  ...email
}
