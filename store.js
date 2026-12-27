// Where the planner's data lives. The core saves on this device.
// A private or public build swaps `Store.adapter` for its own load/save and leaves everything else alone.
window.Store={
  adapter:{
    load(){return localStorage.getItem('project-one')},
    save(text){localStorage.setItem('project-one',text)}
  },
  async load(){try{return JSON.parse(await this.adapter.load())}catch{return null}},
  async save(data){try{await this.adapter.save(JSON.stringify(data));return true}catch{return false}}
};
