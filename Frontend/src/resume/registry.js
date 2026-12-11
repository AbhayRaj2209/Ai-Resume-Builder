// src/resume/registry.js — maps catalog ids (src/data/templates.js) to template components.
import ClassicTemplate from '../components/templates/ClassicTemplate';
import JakesTemplate from '../components/templates/JakesTemplate';
import SimpleTemplate from '../components/templates/SimpleTemplate';
import CorporateTemplate from '../components/templates/CorporateTemplate';
import ModernTemplate from '../components/templates/ModernTemplate';
import CompactTemplate from '../components/templates/CompactTemplate';
import SwissTemplate from '../components/templates/SwissTemplate';
import ExecutiveTemplate from '../components/templates/ExecutiveTemplate';
import OverleafTemplate from '../components/templates/OverleafTemplate';
import TechTemplate from '../components/templates/TechTemplate';
import CreativeTemplate from '../components/templates/CreativeTemplate';
import DesignerTemplate from '../components/templates/DesignerTemplate';

export const templateComponents = {
    classic: ClassicTemplate,
    jakes: JakesTemplate,
    simple: SimpleTemplate,
    corporate: CorporateTemplate,
    modern: ModernTemplate,
    compact: CompactTemplate,
    swiss: SwissTemplate,
    executive: ExecutiveTemplate,
    overleaf: OverleafTemplate,
    tech: TechTemplate,
    creative: CreativeTemplate,
    designer: DesignerTemplate,
};
