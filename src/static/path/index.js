const auth = require('./auth.json')
const users = require('./users.json')
const email = require('./email.json')

module.exports = {
  ...auth,
  ...users,
  ...email
}
