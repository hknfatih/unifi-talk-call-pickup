// One synchronous event loop owns the calls. Identities come from the lab fixture.
class PickupSwitch {
  #calls = new Map()
  #seq = 0
  #users
  constructor(users, {enabled=false, directed=true, code='*8', reserved=[]}={}) {
    if (!/^\*[0-9]{1,4}$/.test(code) ||
        reserved.some(r => r.startsWith(code) || code.startsWith(r)))
      throw Error('Feature code conflict')
    this.#users = structuredClone(users)
    this.enabled = enabled
    this.directed = directed
    this.code = code
    this.audit = []
  }
  #user(id) { return Object.hasOwn(this.#users,id) && this.#users[id] }
  #busy(id) {
    return [...this.#calls.values()].some(c => c.from === id || (c.peer ?? c.target) === id)
  }
  ring(from,target) {
    if (!this.#user(from) || !this.#user(target) || from === target ||
        this.#busy(from) || this.#busy(target)) throw Error('Invalid or busy endpoint')
    const id = ++this.#seq
    this.#calls.set(id,{id,from,target,peer:null})
    return id
  }
  #connect(call,actor) {
    call.peer = actor
    this.audit.push({...call})
    return {...call}
  }
  answer(id,actor) {
    const c = this.#calls.get(id)
    return c && !c.peer && c.target === actor ? this.#connect(c,actor) : null
  }
  dial(actor,digits) {
    const user = this.#user(actor)
    if (!this.enabled || !user || this.#busy(actor) || !digits.startsWith(this.code)) return null
    const ext = digits.slice(this.code.length)
    if (ext && (!this.directed || !/^\d{3}$/.test(ext))) return null
    for (const c of this.#calls.values()) {
      const target = this.#user(c.target)
      if (!c.peer && user.site === target.site && (!ext || target.ext === ext) &&
          user.groups.some(g => target.groups.includes(g))) return this.#connect(c,actor)
    }
    return null
  }
  // PBX events only. A late timeout must never tear down an established call.
  withdraw(id) {
    return this.#calls.get(id)?.peer === null && this.#calls.delete(id)
  }
  hangup(id,actor) {
    const c = this.#calls.get(id)
    return !!c && (c.from === actor || (c.peer !== null && c.peer === actor)) && this.#calls.delete(id)
  }
}
if (typeof module !== 'undefined') module.exports = PickupSwitch
