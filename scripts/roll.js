const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;
const { DragDrop } = foundry.applications.ux;

import { utils } from "./utils.js";

import { o13WaitMixIn } from "./components/wait.js";

export class o13Roll extends Roll {
	constructor(actor, aspect, options = CONFIG["13OMENS"].DEFAULTROLLOPTIONS) {
		super("0");
		
		this._actor = actor;
		this._aspect = aspect;
		
		this._rollData = ({...CONFIG["13OMENS"].DEFAULTROLLOPTIONS, ...foundry.utils.deepClone(options)});

		utils.expandRollData(this._rollData);
		
		this._rollData.targetNumber = this.targetNumber;
		this._rollData.strain = this.strain;

		this._aspectName = this.aspectName;
		this._actorName = this.actorName;
		this._aspectRating = this.aspectRating;;
		this._act = this.act;
		this._storyID = this.storyID;
		
		if (!this._rollData.dicePermut || this._rollData.dicePermut.length == 0) this.drawDice();
		if (!this._rollData.hasAppliedOmenPermut) {
			this._rollData.dicePermut = this.dicePermutOmenApplied;
			this._rollData.hasAppliedOmenPermut = true;
		}
		
		this._canvaliantsacrifice = this.actor?.canValiantSacrifice;
		this._hasvaliantlysacrificed = false;
		
		this._formula = this.formula;
		this.terms = this.constructor.parse(this.formula, this.data);
		
		if (CONFIG.debug.o13?.rolls) console.info(this);
	}

	get rollData() {
		return this._rollData;
	}

	get auxiliaryData() {
		return {
			rating : this.aspectRating,
			aspectName : this.aspectName,
			actorName : this.actorName,
		}
	}
	
	get outcome() {
		if (this.hasValiantlySacrificed) {
			return 2;
		}
		
		if (this.total > this.totalDifficulty) {
			return 1;
		}
		if (this.total == this.totalDifficulty) {
			return 0;
		}
		if (this.total < this.totalDifficulty) {
			return -1;
		}
	}
	
	get resultDiff() {
		return this.total - this.totalDifficulty;
	}
	
	get actor() {
		return this._actor;
	}
	
	get isOwner() {
		return this.actor?.isOwner;
	}
	
	get actorName() {
		return this._actorName || this.actor?.name;
	}
	
	get canValiantSacrifice() {
		return this._canvaliantsacrifice && this.rollsOmenDice && (this.taskRisk != "harmless");
	}
	
	get hasValiantlySacrificed() {
		return this._hasvaliantlysacrificed;
	}

	get aspectRating() {
		return this._aspectRating || this.aspectData?.rating;
	}
	
	get act() {
		return this._act || this.actor?.activeAct;
	}
	
	get storyID() {
		return this._storyID || this.actor?.storyActor?.id;
	}
	
	get woundThreshold() {
		return this._rollData.woundThreshold ?? this.act;
	}
	
	get strainThreshold() {
		return this._rollData.strainThreshold ?? this.act;
	}
	
	get aspect() {
		return this._aspect;
	}
	
	get aspectName() {
		if (this._aspectName) return this._aspectName;
		
		if (this.aspectData?.name) return this.aspectData.name;
		
		return game.i18n.localize("13omens.titles." + this.aspect);
	}
	
	get dicePermut() {
		return this._rollData.dicePermut;
	}
	
	get dicePermutOmenApplied() {
		const dicePermut =  [...this.dicePermut];
		
		const flaws = this.flaws;
		const omenflawcount = flaws.filter(flaw => flaw.isomen).length;
		
		for (let i = this.totalDice-1; i >= this.totalDice-omenflawcount; i--) { //change dice from right to left
			if (i >= 0) {
				const removedDice = dicePermut[i];
				dicePermut[i] = "omen";
				dicePermut.push(removedDice); //make sure no dice ist lost, probably irrelevant, better save than sorry
			}
		}
		
		return dicePermut;
	}
	
	get flaws() {
		return this._rollData.flaws;
	}

	get ignoreAllFlaws() {
		if (!isNaN(this.rollBehaviour?.flawignorethreshold)) return this.actor.maxWounds - this.actor?.woundDiceCount?.omen <= this.rollBehaviour.flawignorethreshold;
	}
	
	get flawsCount() {
		if (this.ignoreAllFlaws) return 0;

		return this._rollData.flaws.filter(flaw => !flaw?.ignored).length + (this.useStrain ? 1 : 0);
	}
	
	get omenflaws() {
		return this._rollData.flaws.filter(flaw => flaw.isomen).length;
	}
	
	get edges() {
		return this._rollData.edges;
	}
	
	get edgesCount() {
		return this._rollData.edges.filter(edge => !edge?.ignored).length;
	}
	
	get FEDifference() {
		return this.edgesCount - this.flawsCount;
	}
	
	get FENumber() {
		return Math.abs(this.FEDifference);
	}
	
	get rollBehaviour() {
		return this._rollData.rollbehaviour ?? {};
	}
	
	get hasRerolls() {
		return this.rollBehaviour.rerolls > 0;
	}
	
	get canReroll() {
		return this.hasRerolls && this.isOwner;
	}
	
	get hasOmenRedraws() {
		return this.rollBehaviour.redrawomendice > 0;
	}
	
	get canOmenRedraw() {
		return this.hasOmenRedraws && this.diceResults.filter(result => result.type == "omen").length /*> this.omenflaws*/ && this.isOwner;
	}
	
	get FERollMod() {
		return this.FEDifference == 0 ? "" : this.FEDifference > 0 ? (this.rollBehaviour.edgehnl ? "klh" : "kh2") : (this.rollBehaviour.flawhnl ? "klh" : "kl2");
	}	
	
	get FEDescription() {
		return this.FEDifference == 0 ? "" : this.FEDifference > 0 ? this.FENumber == 1 ? game.i18n.format("13omens.titles.withEdge", {}) : game.i18n.format("13omens.titles.withEdges", {n : this.FENumber}) : this.FENumber == 1 ? game.i18n.format("13omens.titles.withFlaw", {}) : game.i18n.format("13omens.titles.withFlaws", {n : this.FENumber});
	}	
	
	get taskDifficulty() {
		return this._rollData.taskDifficulty;
	}
	
	get taskRisk() {
		return this._rollData.taskRisk;
	}
	
	get targetNumber() {
		return this._rollData.targetNumber ?? this.aspectData?.targetNumber;
	}
	
	get strain() {
		return this._rollData.strain ?? this.aspectData?.strain
	}
	
	get useStrain() {
		return this.strain && !this.ignoreStrain;
	}
	
	get ignoreStrain() {
		return this._rollData.ignoreStrain;
	}
	
	get aspectData() {
		return this.actor?.getAspectData(this.aspect, true);
	}
	
	get totalDifficulty() {
		return this.targetNumber + this.taskDifficulty;
	}	
	
	get totalDice() {
		return 2 + this.FENumber;
	}
	
	get diceBag() {
		return this.actor.diceBag;
	}
	
	drawDice() {
		this._rollData.dicePermut = utils.randomPermut(this.diceBag);
	}
	
	get formula() {
		const dicePermut = this.dicePermut;
		
		return Array.from({length : this.totalDice}).map((entry, index) => `1d6[${dicePermut[index]}]`).join("+");
		
		return `${this.totalDice}d6`
	}
	
	get termResults() {
		return this.dice.map(die => die.results).flat();
	}
	
	get diceResults() {
		if (!this._evaluated) {
			return [];
		}
		
		const dicePermut = this.dicePermut;

		const termResults = this.termResults;//this.dice.map(die => die.results).flat();

		return termResults.map((result, index) => ({face : result.result, type : dicePermut[index], crossed : result.discarded, mystery : this.canValiantSacrifice}))
	}
	
	get rollsOmenDice() {
		const dicePermut = this.dicePermut;
		return this.termResults?.some((result, index) => dicePermut[index] == "omen");
		
	}
	
	get rollsSafeDice() {
		const dicePermut = this.dicePermut;
		return this.termResults?.some((result, index) => dicePermut[index] == "safe");
	}
	
	async rerollDiceSelection(indices) {
		const dicePermut = this.dicePermut;
		
		const rerollFormula = indices.map(index => `1d6[${dicePermut[index]}]`).join("+");
		const reroll = new Roll(rerollFormula);
		await reroll.evaluate();
		
		await game.dice3d?.showForRoll(reroll);//DSN
		for (const index in indices) {
			this.termResults[indices[index]].result = reroll.dice[index].total;
		}
	}
	
	get firstOmenDice() {
		return this.diceResults.find(result => result.type == "omen");
	}
	
	get firstOmenWoundThresholdDice() {
		return this.diceResults.find(result => result.face <= this.woundThreshold && result.type == "omen");
	}
	
	get firstSafeDice() {
		return this.diceResults.find(result => result.type == "safe");
	}
	
	get hasWound() {
		return this.actor && this.taskRisk != "harmless" && this.diceResults.find(dice => {
			const faceMatches = dice.face <= this.woundThreshold && dice.type == "omen";
			const woundIgnored = this.houseRules.edgeIgnoredDicenoWounds && this.FEDifference > 0 && dice.crossed; //HR

			return faceMatches && !woundIgnored;
		});
	}
	
	get hasStrain() {
		return this.actor && this.taskRisk == "harmless" && this.diceResults.find(dice => dice.face <= this.strainThreshold && dice.type == "omen");
	}
	
	get canCheatDeath() {
		return this.rollsSafeDice && this.actor?.canCheatDeath;
	}
	
	get consequenceTaken() {
		return this._consequenceTaken;
	}
	
	get canTakeConsequence() {
		return (this.actor?.isOwner ?? false) && !this.consequenceTaken && !this.hasValiantlySacrificed;
	}
	
	applyDiceSelection() {
		const termResults = this.termResults;
		
		const numbers = termResults.map(r => r.result);

		if (termResults && termResults.length > 2) {
			let selectors = [...numbers];
			
			switch (this.FERollMod) {
				case "kl2":
					selectors = utils.lowest(numbers, 2);
					break;
				case "kh2":
					selectors = utils.highest(numbers, 2);
					break;
				case "klh":
					selectors = [...utils.lowest(numbers, 1), ...utils.highest(numbers, 1)];
					break;
			}
			
			const selectIndexes = utils.indexesof(numbers, selectors);
			
			for (let i = 0; i < termResults.length; i++) {
				termResults[i].active = selectIndexes.includes(i);
				termResults[i].discarded = !termResults[i].active;
			}
		}
	}
	
	async _evaluate(options = {}) {
		await super._evaluate(options);
		
		this.applyDiceSelection();

		this._total = this._evaluateTotal();
		
		return this;
	}

	_evaluateTotal() {
		this.applyDiceSelection();
		
		return super._evaluateTotal();
	}
	
	async render() {
		return foundry.applications.handlebars.renderTemplate("systems/13omens/templates/rolls/chatRoll.hbs", {roll : this});
	}
	
	toJSON() {
        const json = super.toJSON();
		
		json.evaluated = this._evaluated;
		json.total = this._total;
		
		if (this._terms) {
			json.terms = this._terms.map(term => term.toJSON());
		}
		
        json.o13Data = {
            actorId: this._actor?.id,
            aspect: this._aspect,
			
            rollData: this._rollData,
			
			aspectName: this._aspectName,
			actorName: this._actorName,
			aspectRating: this._aspectRating,
			act: this._act,
			storyID : this._storyID,
			consequenceTaken: this._consequenceTaken,
			canvaliantsacrifice: this._canvaliantsacrifice,
			hasvaliantlysacrificed : this._hasvaliantlysacrificed
        };
		
        return json;
    }
	
    static fromData(data) {
        const o13Data = data.o13Data ?? {};
        const actor = game.actors.get(o13Data.actorId);
        
        const roll = new this(actor, o13Data.aspect, o13Data.rollData);
        
		roll._aspectName = o13Data.aspectName;
		roll._actorName = o13Data.actorName;
		roll._aspectRating = o13Data.aspectRating;
		roll._act = o13Data.act;
		roll._storyID = o13Data.storyID;
		roll._consequenceTaken = o13Data.consequenceTaken;
		roll._canvaliantsacrifice = o13Data.canvaliantsacrifice;
		roll._hasvaliantlysacrificed = o13Data.hasvaliantlysacrificed;
		
        if (data.terms) {
            roll.terms = data.terms.map(term => foundry.dice.terms.RollTerm.fromData(term));
        }
		
		roll._evaluated = data.evaluated;
		roll._total = data.total;
        
        return roll;
    }
	
	async dataAction(event, target, message) {
		const dataAction = target.getAttribute("data-action");
		if (dataAction) {
			switch (dataAction) {
				case "takeWound" : await this.takeWound(); break;
				case "cheatDeath" : await this.cheatDeath(); break;
				case "takeStrain" : await this.takeStrain(); break;
				case "rerollDice" : await this.rerollDice(); break;
				case "redrawOmenDice" : await this.redrawOmenDice(); break;
				case "valiantlysacrifice" : await this.valiantlySacrifice(); break;
				case "refusevaliantsacrifice" : await this.refuseValiantSacrifice(); break;
			}
			
			message.update({
				rolls : [this.toJSON()]
			});
		}
	}
	
	async takeWound() {
		if (this.canTakeConsequence && this.hasWound) {
			this._consequenceTaken = true;
			
			await this.actor.takeWound({face : (this.firstOmenWoundThresholdDice || this.firstOmenDice)?.face});
		}
	}
	
	async cheatDeath() {
		if (this.canTakeConsequence && this.hasWound && this.canCheatDeath) {
			this._consequenceTaken = true;
			
			await this.actor.takeWound({face : (this.firstSafeDice || this.firstOmenDice)?.face, cheatDeath : true});
		}
	}
	
	async takeStrain() {
		if (this.canTakeConsequence && this.hasStrain) {
			this._consequenceTaken = true;
			
			await this.actor.takeStrain(this.aspect);
		}
	}
	
	async rerollDice() {
		if (this.canReroll) {
			this._rollData.rollbehaviour.rerolls -= 1;
			
			const rollcopy = new o13Roll(this.actor, this.aspect, this._rollData);

			await rollcopy.evaluate();
			await rollcopy.toMessage();
		}
	}
	
	async redrawOmenDice() {
		if (this.canOmenRedraw) {
			this._rollData.rollbehaviour.redrawomendice -= 1;
			
			const drawndice = this.totalDice;
			
			const currentPermut = [...this._rollData.dicePermut];
			
			const usedDice = currentPermut.slice(0, drawndice);
			const unusedDice = utils.randomPermut(currentPermut.slice(drawndice));
			
			let redrawndice = 0;
			
			const redrawn = [];
			
			for (let i = 0; i < usedDice.length; i++) {
				if (usedDice[i] == "omen" && redrawndice < unusedDice.length) {
					redrawn.push(i);
					usedDice[i] = unusedDice[redrawndice];
					unusedDice[redrawndice] = "omen";
					
					redrawndice = redrawndice + 1;
				}
			}
			
			this._rollData.dicePermut = [...usedDice, ...unusedDice];
			
			await this.rerollDiceSelection(redrawn);
			
			this._evaluateTotal();
		}
	}
	
	async valiantlySacrifice() {
		if (this.canValiantSacrifice && this.isOwner) {
			this._canvaliantsacrifice = false;
			this._hasvaliantlysacrificed = true;
			
			await this.actor.takeWound({face : 6});
		}
	}
	
	async refuseValiantSacrifice() {
		if (this.canValiantSacrifice  && this.isOwner) {
			await game.dice3d?.showForRoll(this); //DSN
			this._canvaliantsacrifice = false;
		}
	}
	
	get show3d() {//DSN
		return !this.canValiantSacrifice;
	}

	get houseRules() {
		return {
			edgeIgnoredDicenoWounds : game.settings.get("13omens", "HR_edgeIgnoredDicenoWounds")
		}
	}

	toMessage(messageData = {}, options = {}) { //DSN
		messageData.flags ??= {};
		messageData.flags["dice-so-nice"] ??= {};
		messageData.flags["dice-so-nice"].skip = messageData.flags.skip || !this.show3d;
		
		return super.toMessage(messageData, options);
	}
}

export class o13rollConfig extends o13WaitMixIn(HandlebarsApplicationMixin(ApplicationV2)) {
	constructor(actor, data, options = {}) {
		super();
		
		this._actor = actor;
		if (!this.isInspection) this.actor.activeRollConfig = this;
		
		this._data = {
			...CONFIG["13OMENS"].DEFAULTROLLOPTIONS,
			...data
		}

		this._auxiliaryData = options.auxiliaryData || {};
		
		utils.expandRollData(this._data);
		
		this._id = foundry.utils.randomID();
		
		this._secondaryView = options.isSecondary;
		this._closed = false;
		
		if (CONFIG.debug.o13?.rolls) console.info(this);
		
		if (options.quickRoll) o13rollConfig.roll.call(this)
		else if (!this._secondaryView) this._applyUpdate(false, true);
	}
	
	static newRemote(socketData) {
		if (game.user.isGM) {
			if (game.settings.get("13omens", "showRemoteRollConfig") == "never") return;
			
			const actor = fromUuidSync(socketData.actorUuid);
			if (actor && !socketData.closed) {
				const rollConfig = new o13rollConfig(actor, socketData.rollData, {isSecondary : true});
				rollConfig._id = socketData.configID;
				
				rollConfig.render(true);
				
				return rollConfig;
			}
		}
	}
	
	static updateRemote(socketData) {
		const configID = socketData.configID;
		const rollData = socketData.rollData;
		
		const instances = [...foundry.applications.instances.values()];
		
		const rollInstances = instances.filter(instance => instance instanceof o13rollConfig);
		
		const idInstance = rollInstances.find(instance => instance._id == configID);
		
		if (idInstance) {
			if (socketData.closed && idInstance.isSecondaryView) {
				idInstance.close();
			}
			else {
				idInstance._data = foundry.utils.mergeObject(idInstance._data, rollData);
				idInstance._applyUpdate(true);
			}
		}
		else {
			o13rollConfig.newRemote(socketData);
		}
	}

	updateData(data) {
		this._data = {
			...this._data,
			...data
		}

		return this._applyUpdate();
	}

	#dragDropHandler = new DragDrop({
		dragSelector : null,
		dropSelector : ".dropArea",
		callbacks : {
			drop: this._onDrop.bind(this),
		}
	})

	_onRender(context, options) {
		super._onRender(context, options);
		this.#dragDropHandler.bind(this.element);
	}

	get title() {
		return game.i18n.format("13omens.titles.rollConfig", {pcName : this.actorName});
	}
	
	get actor() {
		return this._actor;
	}
	
	get aspect() {
		return this._data.aspect;
	}
	
	get isSecondaryView() {
		return this._secondaryView;
	}

	get isInspection() {
		return !this._actor;
	}
	
	get aspectData() {
		return this.actor?.getAspectData(this.aspect, true);
	}

	get auxiliaryData() {
		return this._auxiliaryData;
	}
	
	get actorName() {
		return this.actor?.name || this.auxiliaryData?.actorName;
	}
	
	get aspectName() {
		return this.aspectData?.name || this.auxiliaryData?.aspectName;
	}
	
	get aspectRating() {
		return this.aspectData?.rating ?? this.auxiliaryData?.rating;
	}
	
	get strain() {
		return this._data.strain && !this._data.ignoreStrain;
	}
	
	get targetNumber() {
		return this._data.targetNumber;
	}
	
	get taskRisk() {
		return this._data.taskRisk;
	}
	
	get taskDifficulty() {
		return this._data.taskDifficulty;
	}
	
	get flaws() {
		return this._data.flaws;
	}
	
	get omenflaws() {
		return this._data.flaws.filter(flaw => flaw.isomen);
	}
	
	get edges() {
		return this._data.edges;
	}
	
	get hostView() {
		return game.user.isGM;
	}
	
	get canAddFlaws() {
		return this.flaws.length + (this.strain ? 1 : 0) < CONFIG["13OMENS"].MAXFE;
	}
	
	get canAddEdges() {
		return this.edges.length < CONFIG["13OMENS"].MAXFE;
	}
	
	addFlaw(flawName = "", omen = false) {
		this._data.flaws = [...this._data.flaws, {name : flawName || game.i18n.localize("13omens.titles.flaw"), isomen : omen}];
		
		this._applyUpdate();
	}
	
	addEdge(edgeName = "") {
		this._data.edges = [...this._data.edges, {name : edgeName || game.i18n.localize("13omens.titles.edge")}];
		
		this._applyUpdate();
	}

	setGearEdge(gear) {
		if (!gear?.isGear || (gear.parent != this.actor)) return false;

		const edges = this._data.edges;

		const currentGearEdge = edges.find(edge => edge.isGearEdge)
		if (!currentGearEdge) edges.push({name : gear.name, id : gear.id, isGearEdge : true})
		else {
			currentGearEdge.name = gear.name;
			currentGearEdge.id = gear.id;
		}

		return this._applyUpdate();
	}
	
	toggleOmenFlaw(index) {
		if (this._data.flaws[index]) this._data.flaws[index].isomen = !this._data.flaws[index].isomen;
	}
	
	static DEFAULT_OPTIONS = {
		tag: "form",
		window: {
			resizable: false,
		},
		position: {
			width: 400,
			height: "auto",
		},
		form: {
			handler: o13rollConfig._onSubmitForm,
			submitOnChange: true,
			closeOnSubmit: false
		},
		actions: {
			reduceTaskDifficulty : o13rollConfig.DAreduceTaskDifficulty,
			increaseTaskDifficulty : o13rollConfig.DAincreaseTaskDifficulty,
			addEmptyFlaw : o13rollConfig.DAaddEmptyFlaw,
			addEmptyEdge : o13rollConfig.DAaddEmptyEdge,
			removeFlaw : o13rollConfig.DAremoveFlaw,
			toggleOmenFlaw : o13rollConfig.DAtoggleOmenFlaw,
			removeEdge : o13rollConfig.DAremoveEdge,
			removeStrain : o13rollConfig.DAremoveStrain,
			roll : o13rollConfig.roll
		}
	};

	static PARTS = {
		main: {
			template: "systems/13omens/templates/rolls/rollConfig.hbs",
		}
	};

	async _prepareContext(options) {
		return {
			config: this,
			taskRisks: CONFIG["13OMENS"].TASKRISKS
		}
    };
	
	static async _onSubmitForm(event, form, formData) {
		for (let key of Object.keys(formData.object)) {
			foundry.utils.setProperty(this._data, key, formData.object[key]);
		}
		
		//this.render(true);
		this._applyUpdate();
	}
	
	_applyUpdate(fromRemote = false, forceRender = false) {
		utils.expandRollData(this._data);
		
		if ((this.rendered || forceRender) && !this._closed) this.render(true);
		
		if (!fromRemote) this._updateRemote();
	}
	
	_updateRemote() {
		if (!this.isInspection) game.system.callSocket("updateRemoteRollConfig", {configID : this._id, rollData : this._data, actorUuid : this.actor.uuid, closed : this._closed});
	}

	async _onDrop(event) {
		event.preventDefault();
		if (this.isInspection) return;

		//const targetElement = event.target;

		const dragData = foundry.applications.ux.TextEditor.implementation.getDragEventData(event);
		if (!dragData) return;

		const droppedObject = await fromUuid(dragData.uuid);

		if (droppedObject?.isGear) {
			this.setGearEdge(droppedObject)
		}
	}
	
	static async DAreduceTaskDifficulty(event, target) {
		if (this.isInspection) return;

		if (this._data.taskDifficulty > CONFIG["13OMENS"].MINTD) this._data.taskDifficulty -= 1;
		
		this._applyUpdate();
	}
	
	static async DAincreaseTaskDifficulty(event, target) {
		if (this.isInspection) return;

		if (this._data.taskDifficulty < CONFIG["13OMENS"].MAXTD) this._data.taskDifficulty += 1;
		
		this._applyUpdate();
	}
	
	static async DAaddEmptyFlaw(event, target) {
		if (this.isInspection) return;

		if (this.canAddFlaws) {
			this.addFlaw();
		}
	}
	
	static async DAaddEmptyEdge(event, target) {
		if (this.isInspection) return;

		if (this.canAddEdges) {
			this.addEdge();
		}
	}
	
	static async DAremoveFlaw(event, target) {
		if (this.isInspection) return;

		const index = target.getAttribute("index");
		
		if (isNaN(index)) return;
		
		this._data.flaws.splice(index, 1);
		
		this._applyUpdate();
	}
	
	static async DAtoggleOmenFlaw(event, target) {
		if (this.isInspection) return;

		const index = target.getAttribute("index");
		
		if (isNaN(index)) return;
		
		this.toggleOmenFlaw(index);
		
		this._applyUpdate();
	}
	
	static async DAremoveStrain(event, target) {
		if (this.isInspection) return;

		this._data.ignoreStrain = true;
		
		this._applyUpdate();
	}
	
	static async DAremoveEdge(event, target) {
		if (this.isInspection) return;

		const index = target.getAttribute("index");
		
		if (isNaN(index)) return;
		
		this._data.edges.splice(index, 1);
		
		this._applyUpdate();
	}
	
	static async roll() {
		if (this.isInspection) return;

		const roll = new o13Roll(this.actor, this.aspect, this._data);

		await roll.evaluate();
		
		this._resolveWait(roll);
		
		await roll.toMessage();
		
		await this.close();
		
		return roll;
	}
	
	async _onClose(options) {
		this._closed = true;
		
		await super._onClose(options);
		
		if (!this.isSecondaryView) this._updateRemote();
	}
}

Hooks.on("renderChatMessageHTML", (message, html) => {
	const o13Buttons = html.querySelectorAll("[data-action]");
	
	const roll = message.rolls[0];

	if (roll instanceof o13Roll) {

		o13Buttons.forEach((button) => {
			const dataAction = button.getAttribute("data-action");

			if (dataAction) {
				button.addEventListener("click", async (event) => {
					roll.dataAction(event, button, message);
				})
			}
		});
	}
})

Hooks.on("getChatMessageContextOptions", (app, menuItems) => {
	menuItems.push({
		icon: "fa-solid fa-magnifying-glass",
		label: game.i18n.localize("13omens.actions.inspectRoll"),
		onClick: (event, element) => {
			const elementData = element.dataset;
			const message = game.messages.get(elementData?.messageId);

			const rolls = message?.rolls;
			const relevantRoll =  rolls?.find(roll => roll instanceof o13Roll);

			if (relevantRoll) {
				console.info("Inspected roll:", relevantRoll);

				new o13rollConfig(undefined, relevantRoll.rollData, {auxiliaryData : relevantRoll.auxiliaryData});
			}
		},
		visible: (element) => {
			const elementData = element.dataset;
			const message = game.messages.get(elementData?.messageId);

			const rolls = message?.rolls;

			return rolls?.find(roll => roll instanceof o13Roll);
		}
	})
})