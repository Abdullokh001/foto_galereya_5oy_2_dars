const fs = require('fs')
const path = require('path')

const readFile = file_name => {
	const filePath = path.join(__dirname, '..', 'data', file_name)
	if (!fs.existsSync(filePath)) {
		return []
	}
	return JSON.parse(fs.readFileSync(filePath, 'utf-8'))
}

const writeFile = (file_name, data) => {
	const filePath = path.join(__dirname, '..', 'data', file_name)
	fs.writeFileSync(filePath, JSON.stringify(data, null, 4))
}

module.exports = {
	readFile,
	writeFile,
}
