import {o13uiHandlerMixin} from "../components/uiHandler.js";
import {o13WaitMixIn} from "../components/wait.js";

const {ApplicationV2, HandlebarsApplicationMixin} = foundry.applications.api;

export class o13inputQuery extends o13WaitMixIn(o13uiHandlerMixin(HandlebarsApplicationMixin(ApplicationV2))) {
    constructor (options = {query : null, type : "text", default : null}) {
        super(options);

        this._closeResolve = options.default;

        this._input = options.default;
        this._query = options.query;
        this._type = options.type;
    }

    static DEFAULT_OPTIONS = {
        window: {
            resizable: false,
        },
        form: {
            handler: o13inputQuery._onSubmitForm,
            submitOnChange: true,
            closeOnSubmit: false
        }
    };

    get input() {
        return this._input;
    }

    get query() {
        return this._query;
    }

    get type() {
        return this._type;
    }

    _configureRenderParts(options) {
        return {
            main: {
                template: `systems/13omens/templates/${"dialogues"}/${"inputQuery"}.hbs`
            }
        };
    }

    static async _onSubmitForm(event, form, formData) {
        for (let key of Object.keys(formData.object)) {
            foundry.utils.setProperty(this, "_" + key, formData.object[key]);
        }

        //this.render(true);
    }

    async _prepareContext(options) {
        const context = await super._prepareContext(options);

        context.inputQuery = this;

        return context;
    }

    async accept(event, target) {
        this._resolveWait(this.input, true);
    }

    async cancel(event, target) {
        this._resolveWait(this._closeResolve, true);
    }
}