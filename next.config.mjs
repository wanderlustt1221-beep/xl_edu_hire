export default {
  outputFileTracingExcludes: {'/*':['./.xl-data/**/*']},
  async headers(){
    return ['/admin','/api/admin'].map(source=>({source,headers:[
      {key:'X-Frame-Options',value:'DENY'},
      {key:'Referrer-Policy',value:'no-referrer'},
      {key:'X-Robots-Tag',value:'noindex, nofollow'},
      {key:'X-Content-Type-Options',value:'nosniff'}
    ]}))
  }
}
