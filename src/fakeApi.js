
export function fakeApi(data) {
  return new Promise((resolve, reject) => {
    const delay = Math.floor(Math.random() * 1400) + 100

    setTimeout(() => {
      const shouldFail = Math.random() < 0.1

      if (shouldFail) {
        reject(new Error('Something went wrong. Please try again.'))
      } else {
        resolve(data)
      }
    }, delay)
  })
}
