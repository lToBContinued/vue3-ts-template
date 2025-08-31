export function downloadFile(fileUrl: string, fileName: string) {
  console.log('>>>>> file: file.ts ~ method: downloadFile <<<<<\n', fileName) // TODO: 删除
  const a = document.createElement('a')
  a.href = fileUrl
  a.download = fileName
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
}
