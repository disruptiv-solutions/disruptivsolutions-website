// U²-Net small (Apache 2.0), Qin et al., via rembg v0.0.0.
// ONNX Runtime Web 1.17.3 (MIT). All inference stays inside this worker.
importScripts('/ornaments/ort.wasm.min.js')
const runtime=self.ort
runtime.env.wasm.numThreads=1
runtime.env.wasm.wasmPaths='/ornaments/'
const ready=runtime.InferenceSession.create('/ornaments/u2netp.onnx',{executionProviders:['wasm']}).catch(()=>null)
self.onmessage=async({data})=>{
 try{
  const model=await ready
  if(!model)throw Error('Model unavailable')
  const n=320*320,input=new Float32Array(n*3)
  const mean=[.485,.456,.406],std=[.229,.224,.225]
  for(let i=0;i<n;i++)for(let k=0;k<3;k++)input[i+k*n]=(data[i*4+k]/255-mean[k])/std[k]
  const out=await model.run({[model.inputNames[0]]:new runtime.Tensor('float32',input,[1,3,320,320])},[model.outputNames[0]])
  self.postMessage(out[model.outputNames[0]].data)
 }catch(e){console.warn(e.message);self.postMessage(null)}
}
